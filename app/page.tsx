"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Check, Phone, CreditCard, Lock, ShoppingCart, ChevronDown, Mail } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useRouter } from "next/navigation"

export default function CheckoutStep1() {
  const router = useRouter()

  const [showDescription, setShowDescription] = useState(false)

  const [timeLeft, setTimeLeft] = useState({
    hours: 0,
    minutes: 9,
    seconds: 42,
  })

  const [formData, setFormData] = useState({
    fullName: "",
    email: "", // Added email field back
    phone: "",
    cpf: "",
  })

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

  const formatCPF = (value: string) => {
    const numbers = value.replace(/\D/g, "")
    if (numbers.length <= 11) {
      return numbers.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4")
    }
    return value
  }

  const formatPhone = (value: string) => {
    const numbers = value.replace(/\D/g, "")
    if (numbers.length <= 11) {
      return numbers.replace(/(\d{2})(\d{5})(\d{4})/, "($1) $2-$3")
    }
    return value
  }

  const handleCPFChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatCPF(e.target.value)
    setFormData({ ...formData, cpf: formatted })
  }

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatPhone(e.target.value)
    setFormData({ ...formData, phone: formatted })
  }

  const handleNextStep = () => {
    // Check if required fields are filled
    if (!formData.fullName.trim()) {
      alert("Por favor, preencha o nome completo")
      return
    }

    if (!formData.phone.trim()) {
      alert("Por favor, preencha o telefone")
      return
    }

    if (!formData.cpf.trim()) {
      alert("Por favor, preencha o CPF")
      return
    }

    // Validate CPF format (should have 11 digits)
    const cpfNumbers = formData.cpf.replace(/\D/g, "")
    if (cpfNumbers.length !== 11) {
      alert("Por favor, preencha um CPF válido")
      return
    }

    // Validate phone format (should have 10 or 11 digits)
    const phoneNumbers = formData.phone.replace(/\D/g, "")
    if (phoneNumbers.length < 10 || phoneNumbers.length > 11) {
      alert("Por favor, preencha um telefone válido")
      return
    }

    // Save form data to localStorage for next steps
    const customerData = {
      name: formData.fullName,
      email: formData.email, // Include email in customer data
      phone_number: formData.phone.replace(/\D/g, ""), // Remove formatting for API
      document: formData.cpf.replace(/\D/g, ""), // Remove formatting for API
    }

    localStorage.setItem("customerData", JSON.stringify(customerData))
    router.push("/step2")
  }

  const getBorderColor = (value: string) => {
    if (value.trim()) {
      return "border-[#D4A574]" // Changed to match icon color (golden brown)
    }
    return "border-gray-300" // Gray when empty
  }

  const getFocusBorderColor = (value: string) => {
    if (value.trim()) {
      return "focus:border-[#D4A574]" // Changed to match icon color (golden brown)
    }
    return "focus:border-[#D4A574]" // Gold when empty and focused
  }

  const isFormValid = () => {
    const cpfNumbers = formData.cpf.replace(/\D/g, "")
    const phoneNumbers = formData.phone.replace(/\D/g, "")

    return (
      formData.fullName.trim() &&
      formData.phone.trim() &&
      formData.cpf.trim() &&
      cpfNumbers.length === 11 &&
      phoneNumbers.length >= 10 &&
      phoneNumbers.length <= 11
    )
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
              <span className="text-gray-400 font-medium text-sm">:</span>
              <div className="bg-[#D4A574] text-white w-8 h-8 rounded-lg flex items-center justify-center text-sm font-semibold">
                {formatTime(timeLeft.minutes)}
              </div>
              <span className="text-gray-400 font-medium text-sm">:</span>
              <div className="bg-[#D4A574] text-white w-8 h-8 rounded-lg flex items-center justify-center text-sm font-semibold">
                {formatTime(timeLeft.seconds)}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl overflow-hidden bg-gray-50">
                <img src="/burgl-logo.png" alt="BURGL Delivery" className="w-full h-full object-cover" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 text-sm">Burgl Delivery</h3>
                <p className="text-gray-500 text-xs">Combo especial</p>
              </div>
            </div>
            <div className="flex flex-col items-end gap-2">
              <div className="text-xl font-bold">
                <span className="text-[#D4A574]">R$</span>
                <span className="text-black">68,90</span>
              </div>
              <div
                className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-1.5 rounded-full flex items-center gap-2 cursor-pointer transition-colors text-xs font-medium"
                onClick={toggleDescription}
              >
                <ShoppingCart size={14} />
                <span>1 item</span>
                <ChevronDown
                  size={14}
                  className={`transition-transform duration-200 ${showDescription ? "rotate-180" : ""}`}
                />
              </div>
            </div>
          </div>

          {showDescription && (
            <div className="mt-4 pt-4 border-t border-gray-100">
              <p className="text-sm text-gray-600 leading-relaxed">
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
            {/* Step 1 - Active */}
            <div className="flex flex-col items-center z-10">
              <div className="w-12 h-12 bg-[#D4A574] text-white rounded-2xl flex items-center justify-center text-lg font-bold border-4 border-white shadow-lg">
                1
              </div>
              <span className="text-xs font-medium text-[#D4A574] mt-2"></span>
            </div>

            {/* Connecting line 1-2 */}
            <div className="flex-1 h-1 bg-gray-200 mx-4 relative">
              <div className="absolute top-0 left-0 h-full w-0 bg-[#D4A574] transition-all duration-300"></div>
            </div>

            {/* Step 2 - Inactive */}
            <div className="flex flex-col items-center z-10">
              <div className="w-12 h-12 bg-gray-200 text-gray-500 rounded-2xl flex items-center justify-center text-lg font-bold border-4 border-white shadow-md">
                2
              </div>
              <span className="text-xs font-medium text-gray-400 mt-2"></span>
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
          <h2 className="text-base font-medium text-gray-800">Dados pessoais</h2>
          <div className="flex items-center gap-2">
            <span className="text-base text-gray-700">Ambiente seguro</span>
            <div className="w-5 h-5 bg-[#D4A574] rounded-full flex items-center justify-center">
              <Check className="text-white" size={12} />
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div>
            <Input
              type="text"
              placeholder="Nome completo"
              value={formData.fullName}
              onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
              className={`w-full px-4 py-6 border-0 border-b-4 ${getBorderColor(formData.fullName)} ${getFocusBorderColor(formData.fullName)} bg-white rounded-none focus:ring-0 focus:outline-none focus:shadow-none text-gray-700 placeholder-gray-400 text-base`}
              style={{ boxShadow: "none" }}
            />
          </div>

          <div className="relative">
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-[#D4A574]" size={18} strokeWidth={2.5} />
            <Input
              type="email"
              placeholder="E-mail (opcional)"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className={`w-full px-4 py-6 pl-12 border-0 border-b-4 ${getBorderColor(formData.email)} ${getFocusBorderColor(formData.email)} bg-white rounded-none focus:ring-0 focus:outline-none focus:shadow-none text-gray-700 placeholder-gray-400 text-base`}
              style={{ boxShadow: "none" }}
            />
          </div>

          <div className="relative">
            <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-[#D4A574]" size={18} strokeWidth={2.5} />
            <Input
              type="tel"
              placeholder="DDD + número"
              value={formData.phone}
              onChange={handlePhoneChange}
              maxLength={15}
              className={`w-full px-4 py-6 pl-12 border-0 border-b-4 ${getBorderColor(formData.phone)} ${getFocusBorderColor(formData.phone)} bg-white rounded-none focus:ring-0 focus:outline-none focus:shadow-none text-gray-700 placeholder-gray-400 text-base`}
              style={{ boxShadow: "none" }}
            />
          </div>

          <div className="relative">
            <CreditCard
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[#D4A574]"
              size={18}
              strokeWidth={2.5}
            />
            <Input
              type="text"
              placeholder="CPF"
              value={formData.cpf}
              onChange={handleCPFChange}
              maxLength={14}
              className={`w-full px-4 py-6 pl-12 border-0 border-b-4 ${getBorderColor(formData.cpf)} ${getFocusBorderColor(formData.cpf)} bg-white rounded-none focus:ring-0 focus:outline-none focus:shadow-none text-gray-700 placeholder-gray-400 text-base`}
              style={{ boxShadow: "none" }}
            />
          </div>
        </div>

        <div className="mt-8 p-4 bg-[#fbf2ed] rounded-lg border border-gray-200">
          <div className="flex items-start gap-3 mb-4">
            <Lock className="text-gray-600 mt-0.5" size={20} strokeWidth={2} />
            <p className="text-gray-700 text-xs leading-relaxed">
              Usamos seus dados de forma segura para garantir a sua satisfação:
            </p>
          </div>

          <div className="space-y-2 border-t border-gray-200 pt-3">
            <div className="flex items-start gap-3">
              <div className="w-4 h-4 bg-[#D4A574] rounded-full flex items-center justify-center mt-0.5 flex-shrink-0">
                <Check className="text-white" size={10} />
              </div>
              <p className="text-gray-700 text-xs">Enviar o seu comprovante de compra e pagamento;</p>
            </div>

            <div className="flex items-start gap-3 border-t border-gray-100 pt-2">
              <div className="w-4 h-4 bg-[#D4A574] rounded-full flex items-center justify-center mt-0.5 flex-shrink-0">
                <Check className="text-white" size={10} />
              </div>
              <p className="text-gray-700 text-xs">Ativar sua devolução caso não fique satisfeito;</p>
            </div>

            <div className="flex items-start gap-3 border-t border-gray-100 pt-2">
              <div className="w-4 h-4 bg-[#D4A574] rounded-full flex items-center justify-center mt-0.5 flex-shrink-0">
                <Check className="text-white" size={10} />
              </div>
              <p className="text-gray-700 text-xs">Acompanhar o andamento do seu pedido.</p>
            </div>
          </div>
        </div>

        <div className="border-t-4 border-gray-200 mt-6"></div>

        <div className="flex justify-end mt-6 mb-4">
          <Button
            onClick={handleNextStep}
            className={`px-4 py-2 rounded-full font-normal text-sm border-2 transition-colors flex items-center gap-2 ${
              isFormValid()
                ? "bg-[#D4A574] text-white border-[#D4A574] hover:bg-[#C19660]"
                : "bg-transparent text-gray-400 border-gray-300 cursor-not-allowed"
            }`}
            disabled={!isFormValid()}
          >
            Entrega <span className={isFormValid() ? "text-white" : "text-gray-400"}>→</span>
          </Button>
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
