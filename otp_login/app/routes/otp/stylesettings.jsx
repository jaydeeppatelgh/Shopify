import pkg from "@remix-run/node";
const { json } = pkg;
import db from "../../db.server";

export async function widgetSettings(request) {
    const url = new URL(request.url);
    const shopDomain = url.searchParams.get("shop");
    console.log("shopDomain ", shopDomain);
    let settings = await db.settings.findUnique({
        where: { shop: shopDomain },
    });
    console.log('settings', settings);
    return json({config: settings.config});
}

export const loader = widgetSettings;
export const action = widgetSettings;