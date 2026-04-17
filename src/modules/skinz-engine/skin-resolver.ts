/** Resolve effective Skin for entity — implement per `system/SALON_X_DEVELOPER_UPDATE_NOTE.md`. */
export async function resolveSkin(
  _entityType: "client" | "stylist" | "salon" | "brand",
  _entityId: string,
): Promise<Record<string, unknown>> {
  return {};
}
