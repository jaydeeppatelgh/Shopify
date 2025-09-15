import { authenticate } from "../shopify.server";
import db from "../db.server";

export const action = async ({ request }) => {
  const { payload, session, topic, shop } = await authenticate.webhook(request);
  const { admin } = await authenticate.admin(request);

  console.log(`Received ${topic} webhook for for ${shop}`);
  const current = payload.current;
  if (topic === "ORDERS_CREATE") {
    const orderData = payload;

    try {
      // Save the customer data to MySQL via Prisma
      if (!orderData || !orderData.id) {
        return new Response("Invalid order data", { status: 400 });
      }
      const hasPreOrderItem = orderData.line_items.some(item => {
      // Check line item properties
      const hasPreOrderProperty = item.properties?.some(
        prop => prop.name.toLowerCase() === "_pre-order" && prop.value?.toLowerCase() === "yes"
      );
      return hasPreOrderProperty;
    });
      await db.order.create({
        data: {
          orderId: orderData.id,
          createdAt: new Date(orderData.created_at),
        },
      });

      if (hasPreOrderItem && !orderData.tags.includes("pre-order")) {
        const mutation = await admin.graphql(`
          mutation addOrderTag($id: ID!, $tags: [String!]!) {
              tagsAdd(id: $id, tags: $tags) {
                node {
                  id
                }
                userErrors {
                  field
                  message
                }
              }
            }
        `);

        const variables = {
          id: `gid://shopify/Order/${orderData.id}`,
          tags: ["pre-order"]
        };

        const response = await client.query({ data: { query: mutation, variables } });
        console.log(response.json());
      }
      return new Response("Order Placed", { status: 200 });
    } catch (error) {
      console.error("Error saving order:", error);
      return new Response("Error", { status: 500 });
    }
  }

  return new Response();
};
