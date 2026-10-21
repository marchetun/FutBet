import { matches } from "@/data/matches";
import { calculateStandings } from "@/lib/calculateStandings";

export default function StandingsPage() {
  const standings = calculateStandings(matches);

   return (
        <section>
            <h1>Clasificación de Football Hub</h1>

            <table className="w-full border-collapse text-center">
                <thead className="bg-gray-200 text-black">
                    <tr>
                        <th>Pos</th>
                        <th>Equipo</th>
                        <th>PJ</th>
                        <th>G</th>
                        <th>E</th>
                        <th>P</th>
                        <th>GF</th>
                        <th>GC</th>
                        <th>PTS</th>
                    </tr>
                </thead>

                <tbody>
                    {standings.map((standing, index) => (
                        <tr key={standing.team} className="border-b">
                            <td className="p-3">{index + 1}</td>
                            <td>{standing.team}</td>
                            <td>{standing.played}</td>
                            <td>{standing.wins}</td>
                            <td>{standing.draws}</td>
                            <td>{standing.losses}</td>
                            <td>{standing.goalsFor}</td>
                            <td>{standing.goalsAgainst}</td>
                            <td>{standing.points}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </section>
    );
}