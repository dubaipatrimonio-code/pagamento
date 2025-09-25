import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    console.log("[v0] Received request body:", body)

    const { customer, amount, cart } = body

    // Validate required fields
    if (!customer || !amount || !cart) {
      return NextResponse.json(
        { success: false, error: "Missing required fields: customer, amount, or cart" },
        { status: 400 },
      )
    }

    // Get environment variables
    const apiToken = process.env.CINQPAY_API_TOKEN
    const apiEndpoint = "https://api.cinqpay.com.br/api"

    console.log("[v0] API Token exists:", !!apiToken)
    console.log("[v0] API Endpoint:", apiEndpoint)

    if (!apiToken || apiToken === "your_actual_cinqpay_api_token_here") {
      return NextResponse.json(
        {
          success: false,
          error: "CinqPay API token não configurado. Configure a variável CINQPAY_API_TOKEN no seu projeto.",
        },
        { status: 400 },
      )
    }

    const fixedAmount = 68.9
    const amountInCents = Math.round(fixedAmount * 100) // 6890 centavos

    const timestamp = Date.now()
    const uniqueId = Math.random().toString(36).substring(2, 15)
    const offerHash = `burgl_offer_${timestamp}_${uniqueId}`
    const productHash = `burgl_product_${timestamp}_${uniqueId}`
    const productId = timestamp // usar timestamp como ID único
    const offerId = timestamp + 1 // usar timestamp + 1 como offer ID único

    // Endpoint correto baseado na documentação oficial
    const endpoint = `${apiEndpoint}/public/v1/transactions?api_token=${apiToken}`

    // Payload baseado na documentação oficial da CinqPay
    const payload = {
      amount: amountInCents, // valor em centavos (inteiro)
      offer_hash: offerHash, // hash único da oferta
      payment_method: "pix", // credit_card, billet, pix
      customer: {
        name: customer.name, // obrigatório
        email: customer.email || "nao-informado@burgl.com", // obrigatório
        phone_number: customer.phone_number, // obrigatório
        document: customer.document, // obrigatório
        street_name: customer.street_name || "",
        number: customer.number || "sn",
        complement: customer.complement || "",
        neighborhood: customer.neighborhood || "",
        city: customer.city || "",
        state: customer.state || "",
        zip_code: customer.zip_code?.replace(/\D/g, "") || "", // remove formatação
      },
      cart: [
        {
          product_hash: productHash, // hash único do produto
          title: "2X Burgl Bacon Em Dobro – 2X Fritas E 2 Latas De Coca-Cola",
          cover: null,
          price: amountInCents, // preço em centavos
          quantity: 1,
          operation_type: 1, // 1- venda principal / 2- orderbump / 3- upsell
          tangible: false,
          product_id: productId, // ID único do produto
          offer_id: offerId, // ID único da oferta
        },
      ],
      installments: 1,
      expire_in_days: 1,
      transaction_origin: "api",
      tracking: {
        src: "",
        utm_source: "",
        utm_medium: "",
        utm_campaign: "",
        utm_term: "",
        utm_content: "",
      },
    }

    console.log("[v0] Sending to CinqPay:", endpoint)
    console.log("[v0] Payload:", JSON.stringify(payload, null, 2))

    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(payload),
    })

    console.log("[v0] Response status:", response.status)

    const contentType = response.headers.get("content-type")
    console.log("[v0] Content-Type:", contentType)

    if (!contentType || !contentType.includes("application/json")) {
      const textResponse = await response.text()
      console.log("[v0] Non-JSON response:", textResponse.substring(0, 500))
      throw new Error("API retornou resposta não-JSON")
    }

    const responseData = await response.json()
    console.log("[v0] Response from CinqPay:", responseData)

    if (response.ok && responseData) {
      let pixData = null
      let transactionData = null

      // A resposta da CinqPay tem a estrutura: { pix: { pix_qr_code, pix_url, qr_code_base64 } }
      if (responseData.pix) {
        pixData = responseData.pix
        transactionData = responseData
      } else if (responseData.data?.pix) {
        pixData = responseData.data.pix
        transactionData = responseData.data
      } else if (responseData.transaction) {
        transactionData = responseData.transaction
        pixData = responseData.transaction.pix
      }

      if (pixData && (pixData.pix_qr_code || pixData.qr_code_base64 || pixData.pix_url)) {
        console.log("[v0] CinqPay API success!")
        return NextResponse.json({
          success: true,
          transaction: {
            id: transactionData?.id || transactionData?.transaction_id || `burgl_${Date.now()}`,
            hash: transactionData?.hash || "",
            status: transactionData?.payment_status || transactionData?.status || "pending",
            amount: amountInCents,
            pix: {
              qr_code: pixData.pix_qr_code || pixData.qr_code,
              qr_code_base64: pixData.qr_code_base64,
              pix_url: pixData.pix_url,
              expires_at: pixData.expires_at || new Date(Date.now() + 30 * 60 * 1000).toISOString(),
            },
            source: "cinqpay_api",
          },
        })
      } else {
        console.log("[v0] PIX data structure:", JSON.stringify(pixData, null, 2))
        throw new Error("Resposta da API não contém dados PIX válidos")
      }
    } else {
      const errorMessage = responseData.message || responseData.error || responseData.errors || "Erro desconhecido"
      console.log("[v0] API Error:", errorMessage)
      throw new Error(`API retornou erro: ${errorMessage}`)
    }
  } catch (error) {
    console.error("[v0] API route error:", error)
    return NextResponse.json(
      {
        success: false,
        error: `Erro ao conectar com a CinqPay: ${error.message}. Verifique se o token está correto e se a oferta está cadastrada no sistema.`,
      },
      { status: 500 },
    )
  }
}
