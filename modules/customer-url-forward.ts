import { ZuploContext, ZuploRequest, environment } from "@zuplo/runtime";

export async function handler(request: ZuploRequest, context: ZuploContext) {
  const token = environment.API_GW_TOKEN;
  const baseUrl = environment.BASE_URL;
  
  const customerId = request.user?.data?.customerId;
  
  if (!customerId) {
    return new Response("Customer ID not found", { status: 403 });
  }
  
  context.log.info("Customer ID:", customerId);
  context.log.info("Base URL:", baseUrl);
  
  const url = new URL(request.url);
  let targetPath = url.pathname;
  
  context.log.info("Original path:", targetPath);
  
  // Map v1 client paths to correct backend versions
  
  // v1 → v1 backend (already correct version)
  if (targetPath === "/v1/domains") {
    targetPath = `/v1/customers/${customerId}/domains`;
  }
  else if (targetPath === "/v1/accounts") {
    targetPath = `/v1/customers/${customerId}/accounts`;
  }
  else if (targetPath === "/v1/accounts/export") {
    targetPath = `/v1/customers/${customerId}/accounts/export`;
  }
  
  // v1 client → v2 backend
  else if (targetPath.match(/^\/v1\/domains\/\d+\/dns\/set_forwarding$/)) {
    targetPath = targetPath.replace(/^\/v1\/domains\//, `/v2/customers/${customerId}/domains/`);
  }
  else if (targetPath.match(/^\/v1\/domains\/\d+\/dns$/)) {
    targetPath = targetPath.replace(/^\/v1\/domains\//, `/v2/customers/${customerId}/domains/`);
  }
  
  // v1 client → v3 backend
  else if (targetPath.match(/^\/v1\/domains\/\d+\/propagation$/)) {
    targetPath = targetPath.replace(/^\/v1\/domains\//, `/v3/customers/${customerId}/domains/`);
  }
  else if (targetPath === "/v1/create_emails") {
    targetPath = "/v3/create_emails";
  }
  else if (targetPath === "/v1/email_accounts/bulk_delete") {
    targetPath = `/v3/customers/${customerId}/email_accounts/bulk_delete`;
  }
  
  const targetUrl = baseUrl + targetPath + url.search;
  
  context.log.info("Target URL:", targetUrl);
  
  const headers = new Headers(request.headers);
  headers.set("Authorization", `Bearer ${token}`);
  
  let body = null;
  if (request.method !== "GET" && request.method !== "HEAD") {
    if (targetPath === "/v3/create_emails") {
      const originalBody = await request.json();
      body = JSON.stringify({
        customer_id: customerId,
        ...originalBody
      });
      headers.set("Content-Type", "application/json");
    } else {
      body = request.body;
    }
  }
  
  try {
    const response = await fetch(targetUrl, {
      method: request.method,
      headers: headers,
      body: body
    });
    
    context.log.info("Response status:", response.status);
    
    return response;
  } catch (error) {
    context.log.error("Error forwarding request:", error);
    return new Response("Error forwarding request", { status: 500 });
  }
}