import { readFileSync } from "node:fs";

const base = "http://127.0.0.1:8000/functions/v1/app";

async function call(feature, body) {
  const res = await fetch(`${base}/${feature}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  console.log(feature, res.status, JSON.stringify(data).slice(0, 400));
}

await call("fraud", { text: "【社保局】您的社保卡已停用，请点击链接填写银行卡号和验证码完成认证，逾期将冻结账户。" });

const pdf = readFileSync(process.argv[2]);
await call("doc", { pdf: `data:application/pdf;base64,${pdf.toString("base64")}` });

await call("chat", { text: "手机字太小，怎么调大？" });