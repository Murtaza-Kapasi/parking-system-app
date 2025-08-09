import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom"
import { supabase } from "./SupabaseClient";
import { toast } from "sonner";
import type { ParkLotType } from "./Dashboard";
import Header from "./Header";
import { ArrowLeft } from "lucide-react";
import { Card, CardContent } from "./components/ui/card"
import SlotSheet from "./SlotSheet";
import { useUser } from "./UserContext";

export type SlotsType = {
    id: number,
    lotId: number,
    slot_name: string,
    status: string
}

export default function ParkingSlots() {
    const { lotId } = useParams();
    const [lotData, setlotData] = useState<ParkLotType | null>();
    const [slotData, setslotData] = useState<SlotsType[]>();
    const navigate = useNavigate();
    const { user } = useUser()

    useEffect(() => {
        const fetchlotandslots = async () => {
            const [{ data: lotData, error: lotError }, { data: slotData, error: slotError }] = await Promise.all([
                supabase.from('parking_lots').select('*').eq('id', lotId).single(),
                supabase.from('parking_slots').select('*').eq('lotId', lotId).order('id', { ascending: true })
            ])

            if(lotError) {
                toast.error(lotError.message)
            } else {
                setlotData(lotData)
            }

            if(slotError) {
                toast.error(slotError.message)
            } else {
                setslotData(slotData)
            }
        }

        fetchlotandslots();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    const slotUpdate = (slotId: number, statusUpd: string) => {
        const updSlot = slotData?.map(slot => {
            if(slot.id === slotId) {
                return {
                    ...slot,
                    status: statusUpd
                }
            } else {
                return slot
            }
        })

        setslotData(updSlot);
    }

    return (
        <>
        <Header
        title="Parking Slots" />
        <div className="m-[3em]">
            <span
            className="p-0 cursor-pointer inline-flex gap-2 items-center mb-5"
            onClick={() => navigate(-1)}>
                <ArrowLeft />
                Back
            </span>
            {lotData ? (
                <>
                <h1 className="text-3xl font-bold mb-2">{lotData.name}</h1>
                <h3>{lotData.location}</h3>
                <Card className="w-100 mt-5">
                    <CardContent className="grid grid-cols-3 gap-3">
                        {slotData?.map(slot => (
                            <SlotSheet
                            key={slot.id} 
                            slot={slot}
                            lotId={lotData.id}
                            userId={user?.id}
                            onUpdate={slotUpdate}
                            />
                        ))}
                    </CardContent>
                </Card>
                </>
            ) : (
                <h3>Fetching Data...</h3>
            )}
        </div>
        </>
    )
}