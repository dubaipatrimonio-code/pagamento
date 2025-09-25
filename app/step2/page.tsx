"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Check, MapPin, ShoppingCart, ChevronDown } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import Link from "next/link"

export default function CheckoutStep2() {
  const [timeLeft, setTimeLeft] = useState({
    hours: 0,
    minutes: 9,
    seconds: 11,
  })

  const [showDescription, setShowDescription] = useState(false)
  const [cep, setCep] = useState("")
  const [showDeliveryOptions, setShowDeliveryOptions] = useState(false)
  const [selectedDelivery, setSelectedDelivery] = useState("free")
  const [totalPrice, setTotalPrice] = useState(32.0)
  const basePrice = 32.0
  const expressDeliveryFee = 4.99

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) {
          return { ...prev, seconds: prev.seconds - 1 }
        } else if (prev.minutes > 0) {
          return { ...prev, minutes: prev.minutes - 1, seconds: 59 }
        } else if (prev.hours > 0) {
          return { hours: prev.hours - 1, minutes: 59, seconds: 59 }
        }
        return prev
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [])

  const formatTime = (time: number) => time.toString().padStart(2, "0")

  const formatCEP = (value: string) => {
    const numbers = value.replace(/\D/g, "")
    if (numbers.length <= 8) {
      return numbers.replace(/(\d{5})(\d{3})/, "$1-$2")
    }
    return value
  }

  const handleCEPChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatCEP(e.target.value)
    setCep(formatted)

    const numbers = formatted.replace(/\D/g, "")
    console.log("[v0] CEP digits entered:", numbers.length, "CEP:", numbers)

    if (numbers.length === 8) {
      console.log("[v0] Triggering automatic CEP search")
      handleCEPSearch(numbers)
    } else {
      setShowDeliveryOptions(false)
      setShowAddressForm(false)
      setAddressData({
        street: "",
        number: "",
        complement: "",
        neighborhood: "",
        city: "",
        state: "",
        noNumber: false,
      })
    }
  }

  const handleCEPSearch = async (cepNumbers?: string) => {
    const cepToSearch = cepNumbers || cep.replace(/\D/g, "")
    console.log("[v0] Starting CEP search for:", cepToSearch)

    if (cepToSearch.length === 8) {
      try {
        console.log("[v0] Fetching CEP data from ViaCEP API")
        const response = await fetch(`https://viacep.com.br/ws/${cepToSearch}/json/`)
        const data = await response.json()

        console.log("[v0] ViaCEP response:", data)

        if (data.erro) {
          alert("CEP não encontrado. Por favor, verifique o CEP digitado.")
          return
        }

        console.log("[v0] Setting address data and showing forms")
        const newAddressData = {
          street: data.logradouro || "",
          number: "",
          complement: "",
          neighborhood: data.bairro || "",
          city: data.localidade || "",
          state: data.uf || "",
          noNumber: false,
        }

        setAddressData(newAddressData)
        setShowAddressForm(true)
        setShowDeliveryOptions(true)

        const addressDataToSave = {
          ...newAddressData,
          cep: cep,
          selectedDelivery: selectedDelivery,
        }
        localStorage.setItem("addressData", JSON.stringify(addressDataToSave))
        localStorage.setItem("totalPrice", totalPrice.toString())
        console.log("[v0] Auto-saved address data to localStorage:", addressDataToSave)
      } catch (error) {
        console.error("Erro ao buscar CEP:", error)
        alert("Erro ao buscar CEP. Tente novamente.")
      }
    }
  }

  const handleCepHelp = () => {
    setShowCepHelp(!showCepHelp)
  }

  const getBorderColor = (value: string) => {
    if (value.trim()) {
      return "border-[#D4A574]" // Golden brown when filled
    }
    return "border-gray-300" // Gray when empty
  }

  const getFocusBorderColor = (value: string) => {
    if (value.trim()) {
      return "focus:border-[#D4A574]" // Golden brown when filled and focused
    }
    return "focus:border-[#D4A574]" // Golden brown when empty and focused
  }

  const handleDeliverySelection = (deliveryType: string) => {
    console.log("[v0] Delivery selection clicked:", deliveryType)
    console.log("[v0] Current selectedDelivery:", selectedDelivery)
    console.log("[v0] Current totalPrice:", totalPrice)

    setSelectedDelivery(deliveryType)
    const newTotalPrice = deliveryType === "express" ? basePrice + expressDeliveryFee : basePrice
    setTotalPrice(newTotalPrice)

    console.log("[v0] New selectedDelivery:", deliveryType)
    console.log("[v0] New totalPrice:", newTotalPrice)

    const addressDataToSave = {
      ...addressData,
      cep: cep,
      selectedDelivery: deliveryType,
    }
    localStorage.setItem("addressData", JSON.stringify(addressDataToSave))
    localStorage.setItem("totalPrice", newTotalPrice.toString())
    console.log("[v0] Auto-saved delivery selection to localStorage:", addressDataToSave)
  }

  const handleAddressChange = (field: string, value: string | boolean) => {
    const newAddressData = { ...addressData, [field]: value }
    setAddressData(newAddressData)

    // Auto-save to localStorage
    const addressDataToSave = {
      ...newAddressData,
      cep: cep,
      selectedDelivery: selectedDelivery,
    }
    localStorage.setItem("addressData", JSON.stringify(addressDataToSave))
    console.log("[v0] Auto-saved address field change to localStorage:", addressDataToSave)
  }

  const [addressData, setAddressData] = useState({
    street: "",
    number: "",
    complement: "",
    neighborhood: "",
    city: "",
    state: "",
    noNumber: false,
  })
  const [showAddressForm, setShowAddressForm] = useState(false)
  const [showCepHelp, setShowCepHelp] = useState(false)

  const isFormValid = () => {
    const cepValid = cep.replace(/\D/g, "").length === 8
    const addressValid =
      showAddressForm &&
      addressData.street.trim() !== "" &&
      (addressData.number.trim() !== "" || addressData.noNumber) &&
      addressData.neighborhood.trim() !== "" &&
      addressData.city.trim() !== "" &&
      addressData.state.trim() !== ""

    return cepValid && addressValid
  }

  const toggleDescription = () => {
    setShowDescription(!showDescription)
  }

  return (
    <div className="min-h-screen bg-[#fbf2ed] max-w-md mx-auto">
      <div className="bg-[#fbf2ed] px-4 pt-4 pb-2">
        <div className="bg-white rounded-3xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <span className="text-gray-500 font-medium text-xs tracking-wide">OFERTA TERMINA EM</span>
            <div className="flex items-center gap-1">
              <div className="bg-[#D4A574] text-white w-8 h-8 rounded-lg flex items-center justify-center text-sm font-semibold">
                {formatTime(timeLeft.hours)}
              </div>
              <span className="text-[#D4A574] font-bold text-sm">:</span>
              <div className="bg-[#D4A574] text-white w-8 h-8 rounded-lg flex items-center justify-center text-sm font-semibold">
                {formatTime(timeLeft.minutes)}
              </div>
              <span className="text-[#D4A574] font-bold text-sm">:</span>
              <div className="bg-[#D4A574] text-white w-8 h-8 rounded-lg flex items-center justify-center text-sm font-semibold">
                {formatTime(timeLeft.seconds)}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <div className="w-12 h-12 rounded-lg overflow-hidden">
                <img src="/burgl-logo.png" alt="BURGL Delivery" className="w-full h-full object-cover" />
              </div>
            </div>
            <div className="flex flex-col items-end">
              <div className="text-lg font-bold mb-1">
                <span className="text-[#D4A574]">R$</span>
                <span className="text-black">{totalPrice.toFixed(2).replace(".", ",")}</span>
              </div>
              <div className="flex items-center gap-1">
                <div
                  className="bg-[#D4A574] text-white px-2 py-1 rounded-sm flex items-center gap-1 cursor-pointer hover:bg-[#C19660] transition-colors"
                  onClick={toggleDescription}
                >
                  <ShoppingCart size={12} />
                  <span className="text-xs font-medium">1</span>
                </div>
                <ChevronDown
                  size={12}
                  className={`text-[#D4A574] transition-transform duration-200 ${showDescription ? "rotate-180" : ""}`}
                />
              </div>
            </div>
          </div>

          {showDescription && (
            <div className="mt-3 pt-3 border-t border-gray-100">
              <p className="text-xs text-gray-600 leading-relaxed">
                6 Hambúrgueres Mesclados Entre Pão Americano E Brioche, Com Cheddar Cremoso, Cream Cheese, Catupiry,
                Alface, Tomate E Bacon Em Bits. Acompanha 10 Nuggets, 420G De Fritas, Molho Especial E Barbecue, Doce E
                4 Litros De Coca-Cola.
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="px-4 py-6">
        <div className="mb-8">
          <div className="flex items-center justify-between relative">
            {/* Step 1 - Completed */}
            <div className="flex flex-col items-center z-10">
              <div className="w-12 h-12 bg-[#D4A574] text-white rounded-2xl flex items-center justify-center text-lg font-bold border-4 border-white shadow-lg">
                <Check size={16} />
              </div>
              <span className="text-xs font-medium text-[#D4A574] mt-2"></span>
            </div>

            {/* Connecting line 1-2 */}
            <div className="flex-1 h-1 bg-gray-200 mx-4 relative">
              <div className="absolute top-0 left-0 h-full w-full bg-[#D4A574] transition-all duration-300"></div>
            </div>

            {/* Step 2 - Active */}
            <div className="flex flex-col items-center z-10">
              <div className="w-12 h-12 bg-[#D4A574] text-white rounded-2xl flex items-center justify-center text-lg font-bold border-4 border-white shadow-lg">
                2
              </div>
              <span className="text-xs font-medium text-[#D4A574] mt-2"></span>
            </div>

            {/* Connecting line 2-3 */}
            <div className="flex-1 h-1 bg-gray-200 mx-4 relative">
              <div className="absolute top-0 left-0 h-full w-0 bg-[#D4A574] transition-all duration-300"></div>
            </div>

            {/* Step 3 - Inactive */}
            <div className="flex flex-col items-center z-10">
              <div className="w-12 h-12 bg-gray-200 text-gray-500 rounded-2xl flex items-center justify-center text-lg font-bold border-4 border-white shadow-md">
                3
              </div>
              <span className="text-xs font-medium text-gray-400 mt-2"></span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between mb-8">
          <h2 className="text-base font-medium text-gray-800">Frete e destino</h2>
          <div className="flex items-center gap-2">
            <span className="text-base text-gray-700">Ambiente seguro</span>
            <div className="w-5 h-5 bg-[#D4A574] rounded-full flex items-center justify-center">
              <Check className="text-white" size={12} />
            </div>
          </div>
        </div>

        <div className="mb-6">
          <div className="flex gap-3 mb-2">
            <Input
              type="text"
              placeholder="00000-000"
              value={cep}
              onChange={handleCEPChange}
              maxLength={9}
              className={`flex-1 px-4 py-6 border-0 border-b-4 ${getBorderColor(cep)} ${getFocusBorderColor(cep)} bg-white rounded-none focus:ring-0 focus:outline-none focus:shadow-none text-gray-700 placeholder-gray-400 text-base font-medium`}
              style={{ boxShadow: "none" }}
            />
            <Button
              onClick={() => handleCEPSearch()}
              className="bg-[#D4A574] hover:bg-[#C19660] text-white px-4 py-2 rounded-md font-medium text-sm border-0"
            >
              Buscar
            </Button>
          </div>
          <button
            onClick={handleCepHelp}
            className="text-gray-600 text-sm underline hover:text-[#D4A574] transition-colors"
          >
            Não sei meu CEP
          </button>

          {showCepHelp && (
            <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <h4 className="font-medium text-gray-800 mb-2">Como encontrar seu CEP:</h4>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Consulte uma conta de luz, água ou telefone</li>
                <li>• Procure em correspondências recebidas</li>
                <li>
                  • Acesse:{" "}
                  <a
                    href="https://buscacepinter.correios.com.br/app/endereco/index.php"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#D4A574] underline hover:text-[#C19660]"
                  >
                    site dos Correios
                  </a>
                </li>
                <li>• Pergunte a um vizinho ou porteiro</li>
              </ul>
            </div>
          )}
        </div>

        {showDeliveryOptions && (
          <div className="space-y-3 mb-6">
            <div
              className={`p-4 rounded-lg border-2 cursor-pointer ${
                selectedDelivery === "free" ? "border-[#D4A574] bg-white" : "border-gray-200 bg-gray-50"
              }`}
              onClick={() => handleDeliverySelection("free")}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                    selectedDelivery === "free" ? "border-[#D4A574] bg-[#D4A574]" : "border-gray-300"
                  }`}
                >
                  {selectedDelivery === "free" && <div className="w-2 h-2 bg-white rounded-full"></div>}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-bold text-gray-800">Grátis</span>
                  </div>
                  <p className="text-sm text-gray-600">Entrega padrão</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-600">30 a 50 minutos pós</p>
                  <p className="text-sm text-gray-600">confirmações úteis</p>
                </div>
              </div>
            </div>

            <div
              className={`p-4 rounded-lg border-2 cursor-pointer ${
                selectedDelivery === "express" ? "border-[#D4A574] bg-white" : "border-gray-200 bg-gray-50"
              }`}
              onClick={() => {
                console.log("[v0] Express delivery div clicked!")
                handleDeliverySelection("express")
              }}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                    selectedDelivery === "express" ? "border-[#D4A574] bg-[#D4A574]" : "border-gray-300"
                  }`}
                >
                  {selectedDelivery === "express" && <div className="w-2 h-2 bg-white rounded-full"></div>}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-bold text-gray-800">
                      <span className="text-[#D4A574]">R$</span>
                      <span className="text-black">4,99</span>
                    </span>
                  </div>
                  <p className="text-sm text-gray-600">Entrega expressa</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-600">até 25 minutos pós</p>
                  <p className="text-sm text-gray-600">confirmações úteis</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {showAddressForm && (
          <div className="space-y-6 mb-6">
            <div className="relative">
              <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-[#D4A574]" size={18} strokeWidth={2.5} />
              <Input
                type="text"
                value={addressData.street}
                onChange={(e) => handleAddressChange("street", e.target.value)}
                className={`w-full px-4 py-6 pl-12 border-0 border-b-4 ${getBorderColor(addressData.street)} ${getFocusBorderColor(addressData.street)} bg-white rounded-none focus:ring-0 focus:outline-none focus:shadow-none text-gray-700 text-base font-medium`}
                style={{ boxShadow: "none" }}
              />
            </div>

            <div className="flex gap-4">
              <div className="flex-1">
                <Input
                  type="text"
                  placeholder="Núm"
                  value={addressData.number}
                  onChange={(e) => handleAddressChange("number", e.target.value)}
                  disabled={addressData.noNumber}
                  className={`w-full px-4 py-6 border-0 border-b-4 ${getBorderColor(addressData.number)} ${getFocusBorderColor(addressData.number)} bg-white rounded-none focus:ring-0 focus:outline-none focus:shadow-none text-gray-700 placeholder-gray-400 text-base`}
                  style={{ boxShadow: "none" }}
                />
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="noNumber"
                  checked={addressData.noNumber}
                  onChange={(e) => {
                    const isChecked = e.target.checked
                    handleAddressChange("noNumber", isChecked)
                    if (isChecked) {
                      handleAddressChange("number", "S/N")
                    } else {
                      handleAddressChange("number", "")
                    }
                  }}
                  className="w-4 h-4 border-2 border-[#D4A574] rounded focus:outline-none focus:ring-0 focus:shadow-none"
                  style={{ boxShadow: "none" }}
                />
                <label htmlFor="noNumber" className="text-sm text-gray-600">
                  S/N
                </label>
              </div>
              <div className="flex-1">
                <Input
                  type="text"
                  value={addressData.neighborhood}
                  onChange={(e) => handleAddressChange("neighborhood", e.target.value)}
                  className={`w-full px-4 py-6 border-0 border-b-4 ${getBorderColor(addressData.neighborhood)} ${getFocusBorderColor(addressData.neighborhood)} bg-white rounded-none focus:ring-0 focus:outline-none focus:shadow-none text-gray-700 text-base font-medium`}
                  style={{ boxShadow: "none" }}
                />
              </div>
            </div>

            <div>
              <Input
                type="text"
                placeholder="Complemento"
                value={addressData.complement}
                onChange={(e) => handleAddressChange("complement", e.target.value)}
                className={`w-full px-4 py-6 border-0 border-b-4 ${getBorderColor(addressData.complement)} ${getFocusBorderColor(addressData.complement)} bg-white rounded-none focus:ring-0 focus:outline-none focus:shadow-none text-gray-700 placeholder-gray-400 text-base`}
                style={{ boxShadow: "none" }}
              />
            </div>

            <div className="flex gap-4">
              <div className="flex-1">
                <Input
                  type="text"
                  value={addressData.city}
                  onChange={(e) => handleAddressChange("city", e.target.value)}
                  className={`w-full px-4 py-6 border-0 border-b-4 ${getBorderColor(addressData.city)} ${getFocusBorderColor(addressData.city)} bg-white rounded-none focus:ring-0 focus:outline-none focus:shadow-none text-gray-700 text-base font-medium`}
                  style={{ boxShadow: "none" }}
                />
              </div>
              <div className="w-16">
                <Input
                  type="text"
                  value={addressData.state}
                  onChange={(e) => handleAddressChange("state", e.target.value)}
                  className={`w-full px-4 py-6 border-0 border-b-4 ${getBorderColor(addressData.state)} ${getFocusBorderColor(addressData.state)} bg-white rounded-none focus:ring-0 focus:outline-none focus:shadow-none text-gray-700 text-base font-medium`}
                  style={{ boxShadow: "none" }}
                />
              </div>
            </div>

            <div className="text-center">
              <button className="text-gray-600 text-sm underline">Outra pessoa vai receber? Clique aqui</button>
            </div>
          </div>
        )}

        <div className="flex justify-between items-center mt-8">
          <Link href="/">
            <Button className="bg-transparent hover:bg-gray-50 text-gray-700 px-6 py-2 rounded-full font-medium text-sm border-0 shadow-none">
              ← Voltar
            </Button>
          </Link>
          {isFormValid() ? (
            <Link href="/step3">
              <Button className="bg-transparent hover:bg-gray-50 text-black px-4 py-2 rounded-full font-normal text-sm border-2 border-[#D4A574] shadow-none gap-2">
                <span>Pagamento</span>
                <span>→</span>
              </Button>
            </Link>
          ) : (
            <Button
              disabled
              className="bg-gray-200 text-gray-400 px-4 py-2 rounded-full font-normal text-sm border-2 border-gray-300 shadow-none gap-2 cursor-not-allowed"
            >
              <span>Pagamento</span>
              <span>→</span>
            </Button>
          )}
        </div>

        <div className="border-2 border-dashed border-[#D4A574] rounded-lg p-3 mb-6 mt-16">
          <div className="flex items-center gap-2">
            <div className="flex gap-0.5">
              <div className="bg-[#D4A574] text-white w-7 h-7 rounded flex items-center justify-center font-bold text-sm">
                0
              </div>
              <div className="bg-[#D4A574] text-white w-7 h-7 rounded flex items-center justify-center font-bold text-sm">
                2
              </div>
              <div className="bg-[#D4A574] text-white w-7 h-7 rounded flex items-center justify-center font-bold text-sm">
                0
              </div>
            </div>
            <p className="text-gray-700 text-sm">pessoas finalizando a compra neste momento.</p>
          </div>
        </div>
      </div>
    </div>
  )
}
