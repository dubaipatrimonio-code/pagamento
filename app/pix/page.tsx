"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { useRouter } from "next/navigation"
import QRCode from "qrcode"
import { Mail, Phone, MapPin } from "lucide-react"

declare global {
  interface Window {
    fbq: (action: string, event: string, data?: any) => void
  }
}

export default function PixPaymentPage() {
  const router = useRouter()
  const [pixData, setPixData] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [copied, setCopied] = useState(false)
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string>("")
  const [timeLeft, setTimeLeft] = useState({
    minutes: 30,
    seconds: 0,
  })
  const [customerData, setCustomerData] = useState<any>({})
  const [addressData, setAddressData] = useState<any>({})

  const playNotificationSound = () => {
    try {
      const audio = new Audio("/notification-sound.mp3")
      audio.volume = 0.5 // Volume moderado
      audio.play().catch((e) => {
        console.log("[v0] Não foi possível tocar o som:", e)
      })
    } catch (error) {
      console.log("[v0] Erro ao criar áudio:", error)
    }
  }

  const trackFacebookPixelEvent = (eventName: string, eventData?: any) => {
    try {
      if (typeof window !== "undefined" && window.fbq) {
        console.log(`[v0] Disparando evento Facebook Pixel: ${eventName}`, eventData)
        window.fbq("track", eventName, eventData)
      }
    } catch (error) {
      console.error("[v0] Erro ao disparar evento Facebook Pixel:", error)
    }
  }

  const getCurrentDate = () => {
    const now = new Date()
    const day = now.getDate()
    const months = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"]
    const month = months[now.getMonth()]
    const year = now.getFullYear()
    return `${day} ${month} ${year}`
  }

  useEffect(() => {
    if (typeof window !== "undefined") {
      console.log("[v0] PIX page - checking localStorage data")

      const customerDataStr = localStorage.getItem("customerData")
      const addressDataStr = localStorage.getItem("addressData")

      console.log("[v0] Customer data from localStorage:", customerDataStr)
      console.log("[v0] Address data from localStorage:", addressDataStr)

      if (!customerDataStr) {
        console.log("[v0] No customer data found - redirecting to step 1")
        alert("Dados do cliente não encontrados. Por favor, volte ao primeiro step.")
        router.push("/")
        return
      }

      try {
        const parsedCustomerData = JSON.parse(customerDataStr)
        const parsedAddressData = addressDataStr ? JSON.parse(addressDataStr) : {}

        console.log("[v0] Parsed customer data:", parsedCustomerData)
        console.log("[v0] Parsed address data:", parsedAddressData)

        setCustomerData(parsedCustomerData)
        setAddressData(parsedAddressData)

        generatePix()
      } catch (error) {
        console.error("[v0] Error parsing localStorage data:", error)
        alert("Erro ao carregar dados. Por favor, volte ao primeiro step.")
        router.push("/")
        return
      }
    }
  }, [])

  useEffect(() => {
    if (pixData?.pix?.expires_at) {
      const expirationTime = new Date(pixData.pix.expires_at).getTime()

      const timer = setInterval(() => {
        const now = new Date().getTime()
        const timeRemaining = expirationTime - now

        if (timeRemaining <= 0) {
          setTimeLeft({ minutes: 0, seconds: 0 })
          clearInterval(timer)
        } else {
          const minutes = Math.floor(timeRemaining / (1000 * 60))
          const seconds = Math.floor((timeRemaining % (1000 * 60)) / 1000)
          setTimeLeft({ minutes, seconds })
        }
      }, 1000)

      return () => clearInterval(timer)
    }
  }, [pixData])

  useEffect(() => {
    if (pixData?.pix?.qr_code || pixData?.pix?.pix_qr_code) {
      const qrCodeString = pixData.pix.qr_code || pixData.pix.pix_qr_code
      QRCode.toDataURL(qrCodeString, {
        width: 200,
        margin: 2,
        color: {
          dark: "#000000",
          light: "#FFFFFF",
        },
      })
        .then((url) => {
          setQrCodeDataUrl(url)
          playNotificationSound()
          console.log("[v0] QR code gerado com sucesso - som tocado")

          trackFacebookPixelEvent("InitiateCheckout", {
            content_name: "6X Burgl Bacon Em Dobro – 2X Fritas E 4 Latas De Coca-Cola",
            content_category: "Food",
            content_ids: ["burgl_combo_6x_oficial"],
            content_type: "product",
            value: 68.9,
            currency: "BRL",
            num_items: 1,
          })
        })
        .catch((err) => {
          console.error("[v0] Error generating QR code:", err)
        })
    }
  }, [pixData])

  const generatePix = async () => {
    setIsLoading(true)

    try {
      if (typeof window === "undefined") {
        setIsLoading(false)
        return
      }

      console.log("[v0] generatePix - checking localStorage data")

      // Get customer data from localStorage
      const customerDataStr = localStorage.getItem("customerData")
      const addressDataStr = localStorage.getItem("addressData")

      console.log("[v0] generatePix - Customer data string:", customerDataStr)
      console.log("[v0] generatePix - Address data string:", addressDataStr)

      if (!customerDataStr) {
        console.log("[v0] generatePix - No customer data found")
        alert("Dados do cliente não encontrados. Por favor, volte ao primeiro step.")
        router.push("/")
        return
      }

      const customerData = JSON.parse(customerDataStr)
      const addressData = addressDataStr ? JSON.parse(addressDataStr) : {}

      console.log("[v0] Customer data:", customerData)
      console.log("[v0] Address data:", addressData)

      const fixedAmount = 68.9

      // Prepare payload for CinqPay API
      const payload = {
        customer: {
          name: customerData.name,
          phone_number: customerData.phone_number,
          document: customerData.document,
          email: customerData.email || "",
          street_name: addressData.street || "",
          number: addressData.number || "",
          complement: addressData.complement || "",
          neighborhood: addressData.neighborhood || "",
          city: addressData.city || "",
          state: addressData.state || "",
          zip_code: addressData.cep?.replace(/\D/g, "") || "",
        },
        amount: fixedAmount,
        cart: [
          {
            product_hash: "burgl_combo_6x_oficial",
            title: "6X Burgl Bacon Em Dobro – 2X Fritas E 4 Latas De Coca-Cola",
            description:
              "6 Hambúrgueres Mesclados Entre Pão Americano E Brioche, Com Cheddar Cremoso, Cream Cheese, Catupiry, Alface, Tomate E Bacon Em Bits. Acompanha 10 Nuggets, 420G De Fritas, Molho Especial E Barbecue, Doce E 4 Litros De Coca-Cola.",
            cover: null,
            price: Math.round(fixedAmount * 100),
            quantity: 1,
            operation_type: 1,
            tangible: false,
            product_id: 1,
            offer_id: 1,
            offer_hash: "BURGL_COMBO_6X_OFICIAL_HASH_68_90",
          },
        ],
      }

      console.log("[v0] Sending payload:", payload)

      const response = await fetch("/api/cinqpay", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      })

      const result = await response.json()
      console.log("[v0] API response:", result)

      if (result.success) {
        setPixData(result.transaction)
        console.log("[v0] Pix generated successfully:", result.transaction)
      } else {
        console.error("[v0] Error generating Pix:", result.error)
        alert(`Erro ao gerar Pix: ${result.error}`)
        router.push("/step3")
      }
    } catch (error) {
      console.error("[v0] Error calling CinqPay API:", error)
      alert("Erro ao processar pagamento. Tente novamente.")
      router.push("/step3")
    } finally {
      setIsLoading(false)
    }
  }

  const handleCopyPixCode = () => {
    const codeToUse = pixData?.pix?.qr_code || pixData?.pix?.pix_qr_code || ""
    if (codeToUse) {
      navigator.clipboard.writeText(codeToUse)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const handleGoBack = () => {
    router.push("/step3")
  }

  const handleConfirmPayment = () => {
    trackFacebookPixelEvent("Purchase", {
      content_name: "6X Burgl Bacon Em Dobro – 2X Fritas E 4 Latas De Coca-Cola",
      content_category: "Food",
      content_ids: ["burgl_combo_6x_oficial"],
      content_type: "product",
      value: 68.9,
      currency: "BRL",
      num_items: 1,
      transaction_id: pixData?.id || `burgl_${Date.now()}`,
      // Dados do cliente para melhor segmentação
      customer_data: {
        em: customerData.email ? btoa(customerData.email.toLowerCase()) : undefined,
        ph: customerData.phone_number ? btoa(customerData.phone_number.replace(/\D/g, "")) : undefined,
        fn: customerData.name ? btoa(customerData.name.split(" ")[0].toLowerCase()) : undefined,
        ln: customerData.name ? btoa(customerData.name.split(" ").slice(-1)[0].toLowerCase()) : undefined,
        ct: addressData.city ? btoa(addressData.city.toLowerCase()) : undefined,
        st: addressData.state ? btoa(addressData.state.toLowerCase()) : undefined,
        zp: addressData.cep ? btoa(addressData.cep.replace(/\D/g, "")) : undefined,
        country: btoa("br"),
      },
    })

    alert("Pagamento confirmado! Conversão registrada no Facebook Pixel.")
    console.log("[v0] Evento Purchase disparado para o Facebook Pixel")
  }

  const formatTime = (time: number) => time.toString().padStart(2, "0")

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#f5f5f5] max-w-md mx-auto flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#D4A574] mx-auto mb-4"></div>
          <p className="text-gray-800 font-medium">Gerando seu PIX...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#fbf2ed] max-w-md mx-auto">
      <div className="px-4 pt-6 pb-4">
        <div className="bg-white rounded-2xl p-6 shadow-lg">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-gray-800 text-xl font-bold">Burgl Delivery </h1>
            <div className="w-8 h-8 bg-gray-200 rounded-lg flex items-center justify-center">
              <img src="/pix-logo-bw.png" alt="PIX Logo" className="w-6 h-6 filter grayscale" />
            </div>
          </div>

          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-gray-800 text-lg font-bold">Pagamento</h2>
              <h2 className="text-gray-800 text-lg font-bold">via Pix</h2>
            </div>
            <div className="text-right">
              <div className="text-sm text-gray-600 mb-1">{getCurrentDate()}</div>
              <div className="text-xs text-gray-500">ID VCMQ8AUXN</div>
            </div>
          </div>

          <div className="text-sm text-gray-800 font-medium mb-4">{customerData.name || "Cliente"}</div>

          <div className="space-y-3 mb-6">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-[#D4A574]/10 rounded-full flex items-center justify-center border-2 border-[#D4A574]/20">
                <Mail className="w-4 h-4 text-[#D4A574]" />
              </div>
              <span className="text-sm text-gray-700">{customerData.email || "E-mail não informado"}</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-[#D4A574]/10 rounded-full flex items-center justify-center border-2 border-[#D4A574]/20">
                <Phone className="w-4 h-4 text-[#D4A574]" />
              </div>
              <span className="text-sm text-gray-700">
                {customerData.phone_number
                  ? `(${customerData.phone_number.slice(0, 2)}) ${customerData.phone_number.slice(2, 7)}-${customerData.phone_number.slice(7)}`
                  : "Telefone não informado"}
              </span>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-[#D4A574]/10 rounded-full flex items-center justify-center border-2 border-[#D4A574]/20 mt-0.5">
                <MapPin className="w-4 h-4 text-[#D4A574]" />
              </div>
              <div className="text-sm text-gray-700">
                <div>CEP: {addressData.cep || "Não informado"}</div>
                <div>{addressData.street || "Endereço não informado"}</div>
                <div>
                  n. {addressData.number || "S/N"}, {addressData.neighborhood || "Bairro não informado"}
                </div>
                <div>
                  {addressData.city || "Cidade não informada"}, {addressData.state || "Estado não informado"}
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-end justify-between mb-6">
            <div>
              <div className="text-sm text-gray-600 mb-1">Total</div>
              <div className="text-3xl font-bold">
                <span className="text-[#D4A574]">R$</span>
                <span className="text-black">
                  {pixData?.amount ? (pixData.amount / 100).toFixed(2).replace(".", ",") : "68,90"}
                </span>
              </div>
            </div>
            <div className="text-right">
              <div className="text-sm text-gray-600 mb-1">Expira em</div>
              <div className="flex items-center gap-1">
                <div className="bg-[#D4A574] text-white px-2 py-1 rounded text-lg font-bold min-w-[32px] text-center">
                  {formatTime(timeLeft.minutes)}
                </div>
                <span className="text-[#D4A574] font-bold text-lg">:</span>
                <div className="bg-[#D4A574] text-white px-2 py-1 rounded text-lg font-bold min-w-[32px] text-center">
                  {formatTime(timeLeft.seconds)}
                </div>
              </div>
            </div>
          </div>

          <div className="text-center text-sm text-gray-600 mb-4">Escaneie o QR CODE ou copie o código</div>

          {/* QR Code */}
          <div className="flex justify-center mb-4">
            <div className="bg-gray-100 p-4 rounded-lg">
              {qrCodeDataUrl ? (
                <img src={qrCodeDataUrl || "/placeholder.svg"} alt="QR Code Pix" className="w-48 h-48" />
              ) : (
                <div className="w-48 h-48 bg-gray-200 rounded flex items-center justify-center">
                  <span className="text-gray-500 text-sm">Gerando QR Code...</span>
                </div>
              )}
            </div>
          </div>

          {/* Botão Copiar Pix */}
          <div className="text-center mb-4">
            <Button
              onClick={handleCopyPixCode}
              className="bg-[#D4A574] hover:bg-[#C19660] text-white px-8 py-3 rounded-lg font-medium text-base"
            >
              {copied ? "Copiado!" : `Copiar Pix`}
            </Button>
          </div>

          {/* Botão Confirmar Pagamento */}
          <div className="text-center mb-6">
            <Button
              onClick={handleConfirmPayment}
              className="bg-[#D4A574] hover:bg-[#C19660] text-white px-8 py-3 rounded-lg font-medium text-base w-full"
            >
              Confirmar Pagamento
            </Button>
          </div>
        </div>
      </div>

      <div className="px-4 pb-4">
        <div className="bg-white rounded-2xl p-6 shadow-lg">
          <div className="text-sm text-gray-800 mb-6">Para finalizar sua compra, complete o Pix no prazo limite.</div>

          {/* Passos numerados */}
          <div className="space-y-4 mb-6">
            <div className="flex items-start gap-3">
              <div className="bg-[#D4A574] text-white rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold flex-shrink-0">
                1
              </div>
              <div className="text-sm text-gray-800">Abra o app do seu banco e entre no ambiente Pix.</div>
            </div>

            <div className="flex items-start gap-3">
              <div className="bg-[#D4A574] text-white rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold flex-shrink-0">
                2
              </div>
              <div className="text-sm text-gray-800">
                Escolha Pagar com QR Code e aponte a câmera para o código acima, ou cole o código identificador da
                transação.
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="bg-[#D4A574] text-white rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold flex-shrink-0">
                3
              </div>
              <div className="text-sm text-gray-800">Confirme as informações e finalize sua compra.</div>
            </div>
          </div>

          {/* Detalhes do produto */}
          <div className="border-t pt-4">
            <div className="text-sm text-gray-800 mb-3">
              <span className="font-medium">Combo Completo: 6X Hambúrgueres</span> Acompanha 10 Nuggets, 420G De Fritas, Molho Especial E Barbecue, Doce E 4 Litros De Coca-Cola.
            </div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-600">Qtd: 1</span>
              <span className="text-sm font-medium">
                <span className="text-[#D4A574]">R$</span>
                <span className="text-black">
                  {pixData?.amount ? (pixData.amount / 100).toFixed(2).replace(".", ",") : "68,90"}
                </span>
              </span>
            </div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-gray-600">Frete</span>
              <span className="bg-[#D4A574] text-white px-2 py-1 rounded text-xs font-bold">GRÁTIS</span>
            </div>
            <div className="flex items-center justify-between font-bold text-lg">
              <span className="text-gray-800">Total</span>
              <span>
                <span className="text-[#D4A574]">R$</span>
                <span className="text-black">
                  {pixData?.amount ? (pixData.amount / 100).toFixed(2).replace(".", ",") : "68,90"}
                </span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
