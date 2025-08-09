import { useEffect, useState } from "react"
import { supabase } from "./SupabaseClient"
import ParkingLot from "./ParkingLot";
import Header from "./Header";
import { toast } from "sonner";

export type ParkLotType = {
    id: number,
    name: string,
    location: string,
    parking_slots: {
        id: number,
        status: string
    }
    created_at: string,
}

export default function Dashboard() {
    const [parkinglots, setParkinglots] = useState<ParkLotType[]>();

    useEffect(() => {
        const getParkingLots = async () => {
            const { data, error } = await supabase
            .from('parking_lots')
            .select(`*, parking_slots!inner (id, status)`)

            if (error) {
                toast.error(`Supabase error: ${error}`);
            } else {
                // console.log("Fetched lots:", data);
                setParkinglots(data);
            }
        }

        getParkingLots();
    }, [])
    
    return (
        <>
        <Header
        title="Dashboard" />
        <div className="m-[3em]">
            {parkinglots ? (
                <div className="grid grid-cols-3 gap-4">
                    {parkinglots.map(lot => (
                        <ParkingLot key={lot.id} data={lot} />
                    ))}
                </div>    
            ): (
                <h3>Fetching Data...</h3>
            )}
        </div>
        </>
    )
}