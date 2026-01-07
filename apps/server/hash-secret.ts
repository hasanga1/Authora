import bcrypt from "bcrypt";

const plainSecret = "iam_dashboard_secret";

async function hashSecret() {
  const hashed = await bcrypt.hash(plainSecret, 10);

  console.log("=".repeat(60));
  console.log("CLIENT SECRET HASHING");
  console.log("=".repeat(60));
  console.log("Plaintext:", plainSecret);
  console.log("Hashed:   ", hashed);
  console.log("=".repeat(60));
  console.log("\nUpdate your database with:");
  console.log(
    `UPDATE applications SET client_secret = '${hashed}' WHERE client_id = 'iam_dashboard_client';`
  );
}

hashSecret();
