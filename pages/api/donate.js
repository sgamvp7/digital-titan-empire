import paypal from "paypal-rest-sdk";

paypal.configure({
  mode: "live", // change to "sandbox" if testing
  client_id: process.env.PAYPAL_CLIENT_ID,
  client_secret: process.env.PAYPAL_CLIENT_SECRET,
});

export default function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { amount } = req.body;
  const create_payment_json = {
    intent: "sale",
    payer: {
      payment_method: "paypal",
    },
    redirect_urls: {
      return_url: `${process.env.HOST_URL}/donate-success`,
      cancel_url: `${process.env.HOST_URL}/donate-cancel`,
    },
    transactions: [
      {
        amount: {
          currency: "USD",
          total: amount,
        },
        description: "Support the Digital Titan Empire",
      },
    ],
  };

  paypal.payment.create(create_payment_json, function (error, payment) {
    if (error) {
      console.error(error);
      return res.status(500).json({ error: "Payment creation failed" });
    } else {
      for (let i = 0; i < payment.links.length; i++) {
        if (payment.links[i].rel === "approval_url") {
          return res.status(200).json({ url: payment.links[i].href });
        }
      }
      return res.status(500).json({ error: "No approval URL found" });
    }
  });
}
