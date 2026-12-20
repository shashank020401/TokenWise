export interface OptimizationEmailData {
  currentMonthlyCost: number;
  optimizedMonthlyCost: number;
  monthlySavings: number;
  annualSavings: number;
  savingsPercentage: number;
  totalWorkloads: number;
  clientUrl: string;
}

const currency = (value: number): string =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(value);

const escapeHtml = (value: string): string =>
  value.replace(/[&<>"']/g, (char) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[char] ?? char;
  });

export function optimizationReportEmail(
  data: OptimizationEmailData
): string {
  const url = new URL("/optimizer", data.clientUrl);

  if (!["https:", "http:"].includes(url.protocol)) {
    throw new Error("Invalid application URL.");
  }

  const safeUrl = escapeHtml(url.toString());

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport"
        content="width=device-width, initial-scale=1.0">
  <title>TokenWise Optimization Report</title>
</head>

<body style="
  margin:0;
  padding:24px 12px;
  background:#09090B;
  color:#FAFAFA;
  font-family:Geist,Arial,sans-serif;
">

<table role="presentation" width="100%"
  cellspacing="0" cellpadding="0"
  style="max-width:600px;margin:0 auto;
  background:#141417;border:1px solid #27272A;
  border-radius:20px;">

<tr>
<td style="padding:32px;">

  <div style="font-size:26px;font-weight:700;">
    Token<span style="color:#C2F527;">Wise</span>
  </div>

  <div style="height:1px;background:#27272A;
    margin:24px 0;"></div>

  <p style="color:#C2F527;font-size:11px;
    letter-spacing:2px;">
    OPTIMIZATION REPORT
  </p>

  <h1 style="font-size:32px;line-height:1.2;
    margin:16px 0;">
    Your AI spend,<br>
    <span style="color:#C2F527;">optimized.</span>
  </h1>

  <p style="color:#A1A1AA;font-size:14px;
    line-height:1.8;">
    Your TokenWise optimization analysis is ready.
    Here is your estimated AI infrastructure
    cost breakdown.
  </p>

  <div style="background:#09090B;
    border:1px solid #C2F52740;
    border-radius:16px;padding:24px;
    margin:28px 0;">

    <p style="font-size:11px;color:#A1A1AA;
      letter-spacing:1px;">
      ESTIMATED ANNUAL SAVINGS
    </p>

    <div style="font-size:36px;
      font-weight:700;color:#C2F527;">
      ${currency(data.annualSavings)}
    </div>

    <p style="color:#C2F527;font-size:13px;">
      ${data.savingsPercentage.toFixed(1)}%
      estimated cost reduction
    </p>
  </div>

  <table role="presentation" width="100%"
    cellspacing="0" cellpadding="12"
    style="font-size:14px;">

    <tr>
      <td style="color:#A1A1AA;">
        Current monthly cost
      </td>
      <td align="right">
        ${currency(data.currentMonthlyCost)}
      </td>
    </tr>

    <tr>
      <td style="color:#A1A1AA;">
        Optimized monthly cost
      </td>
      <td align="right" style="color:#C2F527;">
        ${currency(data.optimizedMonthlyCost)}
      </td>
    </tr>

    <tr>
      <td style="color:#A1A1AA;">
        Monthly savings
      </td>
      <td align="right" style="color:#C2F527;">
        ${currency(data.monthlySavings)}
      </td>
    </tr>

    <tr>
      <td style="color:#A1A1AA;">
        Workloads analyzed
      </td>
      <td align="right">
        ${data.totalWorkloads}
      </td>
    </tr>

  </table>

  <table role="presentation" width="100%"
    cellspacing="0" cellpadding="0"
    style="margin-top:28px;">
    <tr>
      <td align="center" bgcolor="#C2F527"
        style="border-radius:12px;">
        <a href="${safeUrl}"
          style="display:block;padding:16px;
          color:#09090B;font-weight:700;
          text-decoration:none;">
          Explore TokenWise &rarr;
        </a>
      </td>
    </tr>
  </table>

  <p style="font-size:11px;color:#A1A1AA;
    line-height:1.8;margin-top:24px;">
    Savings are estimates based on your workload,
    catalog pricing and optimization assumptions.
    Actual costs and model quality may vary.
  </p>

  <div style="height:1px;background:#27272A;
    margin:24px 0;"></div>

  <p style="text-align:center;color:#C2F527;
    font-weight:600;font-size:14px;">
    Spend Less. Build More.
  </p>

  <p style="text-align:center;color:#A1A1AA;
    font-size:11px;">
    TokenWise &middot; LLM Cost Intelligence
  </p>

  <p style="text-align:center;color:#A1A1AA;
    font-size:11px;">
    You received this transactional email
    because an optimization report was requested.
  </p>

</td>
</tr>
</table>

</body>
</html>
`;
}