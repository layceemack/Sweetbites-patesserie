import { db, headers, json } from "./_shared.js";

export async function handler(event) {
  if (event.httpMethod === "OPTIONS") return { statusCode: 204, headers };
  if (event.httpMethod !== "POST") return json(405,{error:"Method not allowed."});
  try {
    const body = JSON.parse(event.body || "{}");
    const c = body.customer || {};
    const items = body.items || [];
    if (!c.name?.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email||"") || !c.phone?.trim()) return json(400,{error:"Enter your name, a valid email and phone number."});
    if (!c.delivery_date || !c.delivery_time || !Array.isArray(items) || !items.length) return json(400,{error:"Complete the delivery details and add at least one product."});
    const today = new Date().toLocaleDateString("en-CA",{timeZone:"Africa/Lagos"});
    if (c.delivery_date < today) return json(400,{error:"Delivery date cannot be in the past."});
    if (!["delivery","pickup"].includes(c.delivery_method)) return json(400,{error:"Choose delivery or pickup."});
    if (c.delivery_method==="delivery" && !c.address?.trim()) return json(400,{error:"Enter a delivery address."});
    if (items.some(x=>!x.product_id || !Number.isInteger(Number(x.quantity)) || Number(x.quantity)<1 || Number(x.quantity)>30)) return json(400,{error:"One or more cart quantities are invalid."});
    const client = db();
    const ids = [...new Set(items.map(x=>x.product_id))];
    const {data: products,error:pe}=await client.from("products").select("id,name,price,available").in("id",ids);
    if(pe) throw pe;
    if(products.length!==ids.length || products.some(p=>!p.available)) return json(400,{error:"One or more selected cakes are no longer available. Refresh the menu and try again."});
    const productMap=new Map(products.map(p=>[p.id,p]));
    const orderItems=items.map(x=>{const p=productMap.get(x.product_id);const quantity=Number(x.quantity);return {product_id:p.id,product_name:p.name,unit_price:Number(p.price),quantity,line_total:Number(p.price)*quantity};});
    const subtotal=orderItems.reduce((n,x)=>n+x.line_total,0);
    const reference=`SB-${new Date().toISOString().slice(2,10).replaceAll("-","")}-${Math.random().toString(36).slice(2,7).toUpperCase()}`;
    const order={order_reference:reference,customer_name:c.name.trim(),customer_email:c.email.trim().toLowerCase(),customer_phone:c.phone.trim(),delivery_method:c.delivery_method,delivery_date:c.delivery_date,delivery_time:c.delivery_time,delivery_address:c.delivery_method==="pickup"?"":(c.address||"").trim(),customer_notes:(c.notes||"").trim(),subtotal,additional_charges:0,total:subtotal,status:"pending"};
    const {data:saved,error:oe}=await client.from("orders").insert(order).select().single();
    if(oe) throw oe;
    const {error:ie}=await client.from("order_items").insert(orderItems.map(x=>({...x,order_id:saved.id})));
    if(ie){await client.from("orders").delete().eq("id",saved.id);throw ie;}
    return json(201,{orderReference:reference,customerName:order.customer_name,customerEmail:order.customer_email,customerPhone:order.customer_phone,deliveryMethod:order.delivery_method,deliveryDate:order.delivery_date,deliveryTime:order.delivery_time,deliveryAddress:order.delivery_address,notes:order.customer_notes,subtotal,total:order.total,items:orderItems.map(x=>({name:x.product_name,quantity:x.quantity,lineTotal:x.line_total}))});
  } catch(e) {
    console.error("create-order:",e);
    return json(500,{error:e.message||"Unable to place order."});
  }
}
