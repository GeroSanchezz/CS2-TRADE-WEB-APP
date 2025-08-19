import { getUserFromCookie } from "@/lib/auth"
import { isTradeOwner } from "@/lib/database"
import { supabase } from "@/lib/supabase"
import { cookies } from "next/headers"
import type { NextRequest } from "next/server"

/**
 * API route para eliminar una oferta de intercambio
 */
export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const cookieStore = cookies()
    const user = await getUserFromCookie(cookieStore)

    if (!user) {
      return Response.json({ error: "Not authenticated" }, { status: 401 })
    }

    const tradeId = params.id

    // Verificar que el usuario sea el propietario del trade
    const isOwner = await isTradeOwner(tradeId, user.steamid)
    if (!isOwner) {
      return Response.json({ error: "You can only delete your own trades" }, { status: 403 })
    }

    console.log("Deleting trade:", tradeId, "by user:", user.personaname)

    // Eliminar el trade de la base de datos
    const { error } = await supabase.from("trades").delete().eq("id", tradeId)

    if (error) {
      console.error("Error deleting trade:", error)
      throw new Error(`Failed to delete trade: ${error.message}`)
    }

    return Response.json({
      success: true,
      message: "Trade deleted successfully",
    })
  } catch (error) {
    console.error("Delete trade API error:", error)

    return Response.json(
      {
        error: "Failed to delete trade",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}
