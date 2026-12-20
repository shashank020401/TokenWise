const escapeHtml = (value: string): string =>
  value.replace(/[&<>"']/g, (char) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" } as Record<string, string>)[char] ?? char
  );

export function pricingConfirmationEmail(confirmUrl: string) {
  const safeUrl = escapeHtml(confirmUrl);
  return {
    subject: "Confirm your TokenWise pricing updates",
    html: `<!doctype html>
<html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head>
<body style="margin:0;padding:24px 12px;background:#09090b;color:#fafafa;font-family:Geist,Arial,sans-serif">
<table role="presentation" width="100%" style="max-width:560px;margin:auto;background:#141417;border:1px solid #27272a;border-radius:20px"><tr><td style="padding:32px">
<div style="font-size:26px;font-weight:bold">Token<span style="color:#C2F527">Wise</span></div>
<h1 style="font-size:30px;line-height:1.2">Stay ahead of AI pricing.</h1>
<p style="color:#a1a1aa;line-height:1.7">Confirm your address to receive model pricing updates. Your subscription is not active until you confirm.</p>
<a href="${safeUrl}" style="display:block;padding:16px;text-align:center;background:#C2F527;color:#09090b;border-radius:12px;font-weight:bold;text-decoration:none">Confirm subscription &rarr;</a>
<p style="font-size:13px;color:#a1a1aa;line-height:1.6">This link expires in 24 hours. If you did not request updates, ignore this email. No subscription will be activated.</p>
<p style="border-top:1px solid #27272a;padding-top:22px;text-align:center;color:#C2F527">Spend Less. Build More.</p>
</td></tr></table></body></html>`,
    text: "Confirm your TokenWise pricing updates:\n" + confirmUrl + "\n\nThis link expires in 24 hours. Ignore this message if you did not request updates.",
  };
}
