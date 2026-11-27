import Link from "next/link";
import { notFound } from "next/navigation";
import { money, rooms } from "../../../lib/listings";

export default async function DemoSource({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const room = rooms.find(item => item.id === id);
  if (!room) notFound();
  return <main id="main" className="shell detail">
    <Link className="back" href={`/room/${id}`}>Back to room details</Link>
    <p className="demo">Demo fixture source</p>
    <h1>{room.title}</h1>
    <p>{room.description}</p><p>{money(room.rent)} per month</p>
    <p>This fictional post is provided for testing. Availability is unknown.</p>
  </main>;
}
