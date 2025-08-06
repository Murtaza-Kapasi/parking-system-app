import type { ParkLotType } from "./Dashboard";
import { Card, CardContent } from "./components/ui/card";
import { Link } from "react-router-dom";

export default function ParkingLot({ data }: {data: ParkLotType}) {
    console.log(data);

    return (
        <>
        <Link to={`/lot/${data.id}`}>
            <Card className="bg-secondary hover:bg-[white] transition-all">
                <CardContent>
                    <h3 className="text-lg font-bold mb-3">{data.name}</h3>
                    <p>{data.location}</p>
                </CardContent>
            </Card>
        </Link>
        </>
    )
}