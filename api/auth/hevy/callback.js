
export default function handler(req, res) {
  res.setHeader("Content-Type", "text/plain; charset=utf-8");

  if (req.method !== "GET") {
    return res.status(405).send("Method not allowed");
  }

  return res.status(200).send(
    "Hevy Form OAuth callback is online. Authentication setup is pending."
  );
}
