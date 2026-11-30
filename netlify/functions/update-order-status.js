import { adminFromEvent, headers, json, mailer, emailHtml, logEmail } from "./_shared.js";

export async function handler(event) {
  if(event.httpMethod==="OPTIONS")return{statusCode:204,headers};
  if(event.httpMethod!=="POST")return json(405,{error:"Method not allowed."});
  let client, order, emailStatus="failed";
  try{
    ({client}=await adminFromEvent(event));
    const {orderId,status}=JSON.parse(event.body||"{}");
    if(!orderId||!["confirmed","cancelled","completed"].includes(status))return json(400,{error:"Invalid order or status."});
    const {data:existing,error:oe}=await client.from("orders").select("*").eq("id",orderId).single();
    if(oe||!existing)return json(404,{error:"Order not found."});
    if(status==="confirmed"&&existing.status!=="pending")return json(409,{error:"Only pending orders can be confirmed."});
    if(status==="cancelled"&&!["pending","confirmed"].includes(existing.status))return json(409,{error:"This order cannot be cancelled in its current status."});
    if(status==="completed"&&existing.status!=="confirmed")return json(409,{error:"Only confirmed orders can be completed."});
    const updates={status,updated_at:new Date().toISOString()};
    if(status==="confirmed")updates.confirmed_at=new Date().toISOString();
    if(status==="cancelled")updates.cancelled_at=new Date().toISOString();
    const {data:updated,error:ue}=await client.from("orders").update(updates).eq("id",orderId).select().single();
    if(ue)throw ue;order=updated;
    if(status==="confirmed"||status==="cancelled"){
      const {data:items}=await client.from("order_items").select("*").eq("order_id",orderId);
      const isConfirmed=status==="confirmed";
      const subject=isConfirmed?"Your Sweetbites Patisserie Order Has Been Confirmed":"Update Regarding Your Sweetbites Patisserie Order";
      const title=isConfirmed?"Your order is confirmed.":"An update to your order.";
      const intro=isConfirmed?"We're delighted to confirm your order. We look forward to making your celebration special.":"We're sorry, but your order has been cancelled. Please contact our studio if you would like to discuss this.";
      try{
        const transporter=mailer();
        const info=await transporter.sendMail({from:process.env.EMAIL_FROM,to:order.customer_email,subject,html:emailHtml({title,intro,order,items:items||[]})});
        emailStatus=info.accepted?.length?"sent":"failed";
        await logEmail(client,{order_id:orderId,recipient:order.customer_email,email_type:status,status:emailStatus,error_message:emailStatus==="sent"?null:"SMTP did not accept the recipient",provider_message_id:info.messageId||null,sent_at:emailStatus==="sent"?new Date().toISOString():null});
      }catch(mailError){
        emailStatus="failed";console.error("Email sending failed:",mailError);
        await logEmail(client,{order_id:orderId,recipient:order.customer_email,email_type:status,status:"failed",error_message:mailError.message});
      }
    }else emailStatus="not_required";
    return json(200,{success:true,status:order.status,emailStatus});
  }catch(e){
    console.error("update-order-status:",e);
    const code=e.message==="Authentication required."||e.message==="Invalid or expired session."?401:e.message==="Administrator access required."?403:500;
    return json(code,{error:e.message||"Unable to update order."});
  }
}
