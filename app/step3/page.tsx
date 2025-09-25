"use client"

import { useState, useEffect } from "react"
import { Check, ShoppingCart, ArrowLeft, ChevronDown } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useRouter } from "next/navigation"

export default function CheckoutStep3() {
  const router = useRouter()

  const [timeLeft, setTimeLeft] = useState({
    hours: 0,
    minutes: 8,
    seconds: 53,
  })

  const [showDescription, setShowDescription] = useState(false)
  const [selectedPayment, setSelectedPayment] = useState("pix")
  const [isLoading, setIsLoading] = useState(false)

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

  const handleGeneratePix = async () => {
    router.push("/pix")
  }

  const handleGoBack = () => {
    router.push("/step2")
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
                <span className="text-black">68,90</span>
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
            <div className="flex flex-col items-center z-10">
              <div className="w-12 h-12 bg-[#D4A574] text-white rounded-2xl flex items-center justify-center text-lg font-bold border-4 border-white shadow-lg">
                <Check size={16} />
              </div>
            </div>
            <div className="flex-1 h-1 bg-gray-200 mx-4 relative">
              <div className="absolute top-0 left-0 h-full w-full bg-[#D4A574] transition-all duration-300"></div>
            </div>
            <div className="flex flex-col items-center z-10">
              <div className="w-12 h-12 bg-[#D4A574] text-white rounded-2xl flex items-center justify-center text-lg font-bold border-4 border-white shadow-lg">
                <Check size={16} />
              </div>
            </div>
            <div className="flex-1 h-1 bg-gray-200 mx-4 relative">
              <div className="absolute top-0 left-0 h-full w-full bg-[#D4A574] transition-all duration-300"></div>
            </div>
            <div className="flex flex-col items-center z-10">
              <div className="w-12 h-12 bg-[#D4A574] text-white rounded-2xl flex items-center justify-center text-lg font-bold border-4 border-white shadow-lg">
                3
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between mb-8">
          <h2 className="text-base font-medium text-gray-800">
            Opções de
            <br />
            pagamento
          </h2>
          <div className="flex items-center gap-2">
            <span className="text-base text-gray-700">
              Ambiente
              <br />
              seguro
            </span>
            <div className="w-6 h-6 bg-[#D4A574] rounded-full flex items-center justify-center">
              <Check className="text-white" size={14} />
            </div>
          </div>
        </div>

        <div className="mb-8">
          <Button
            onClick={handleGeneratePix}
            disabled={isLoading}
            className="w-full bg-[#fbf2ed] hover:bg-gray-50 text-gray-800 border-2 border-[#D4A574] rounded-lg py-4 font-medium text-lg flex items-center justify-center gap-3 disabled:opacity-50"
          >
            <img src="/pix-logo.png" alt="Pix" className="w-6 h-6 filter brightness-0" />
            Pix
          </Button>
        </div>

        <div className="flex justify-between items-center mb-8">
          <Button
            onClick={handleGoBack}
            className="bg-transparent hover:bg-gray-50 text-gray-700 px-0 py-2 rounded-full font-medium text-sm border-0 shadow-none flex items-center gap-2"
          >
            <ArrowLeft size={16} />
            Voltar
          </Button>

          <Button
            onClick={handleGeneratePix}
            disabled={isLoading}
            className="bg-[#D4A574] hover:bg-[#C28A59] text-white px-12 py-4 rounded-full font-medium text-base disabled:opacity-50"
          >
            Gerar Pix
          </Button>
        </div>

        {/* Social Proof */}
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
