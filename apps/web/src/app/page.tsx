import Link from "next/link";

const matches_route = "/matches";
export default function Home(){
  return (
    <main>
      <h1>FUTBET SP</h1>
      <p>Bienvenido a nuestra plataforma de fútbol</p>
      <Link href={matches_route}>Ver partidos</Link>
    </main>
  );
}