import type { ParkLotType } from "./Dashboard";
import { Card, CardContent } from "./components/ui/card";
import { Link } from "react-router-dom";

export default function ParkingLot({ data }: {data: ParkLotType}) {
    console.log(data)

    const SlotsCounts = () => {
        let availableCount = 0;
        let bookedCount = 0;
        let reservedCount = 0;

        data?.parking_slots.forEach(slot => {
            if(slot.status === "Available") {
                availableCount += 1
            }
            if(slot.status === "Booked") {
                bookedCount += 1
            }
            if(slot.status === "Reserved") {
                reservedCount += 1
            }
    })

        return {
            availableCount, bookedCount, reservedCount
        }
    }
    const { availableCount, bookedCount, reservedCount } = SlotsCounts();

    return (
        <>
        <Link to={`/lot/${data.id}`}>
            <Card className="bg-secondary hover:bg-[white] transition-all">
                <CardContent>
                    <h3 className="text-lg font-bold mb-3">{data.name}</h3>
                    <p>{data.location}</p>
                    <div className="counts-wrap flex gap-3 mt-4 justify-end">
                        <div className="flex availableCount items-center gap-1">
                            <span className="color bg-green-800 w-[10px] h-[10px] rounded-[50%]"></span>
                            <span className="leading-none">{availableCount}</span>
                        </div>
                        <div className="flex reservedCount items-center gap-1">
                            <span className="color bg-yellow-500 w-[10px] h-[10px] rounded-[50%]"></span>
                            <span className="leading-none">{reservedCount}</span>
                        </div>
                        <div className="flex bookedCount items-center gap-1">
                            <span className="color bg-red-500 w-[10px] h-[10px] rounded-[50%]"></span>
                            <span className="leading-none">{bookedCount}</span>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </Link>
        </>
    )
}