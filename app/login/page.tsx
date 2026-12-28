import { connection } from "next/server";
import { Bottle } from "@/components/Bottle";
import { read } from "@/lib/store";
import { LoginForm } from "./LoginForm";

export default async function Page() {
  await connection();
  const setup = !(await read()).admin;
  return <>
    <p className="brand"><Bottle className="mark" />JTap</p>
    <section className="panel">
      <h2>{setup ? "Create the admin account" : "Log in"}</h2>
      <LoginForm setup={setup} />
    </section>
  </>;
}
