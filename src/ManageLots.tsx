import { useEffect, useState } from "react";
import Header from "./Header";
import { supabase } from "./SupabaseClient";
import { toast } from "sonner";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./components/ui/table";
import { Button } from "./components/ui/button";
import { useForm } from "react-hook-form";
import { Label } from "@radix-ui/react-label";
import { Input } from "./components/ui/input";

type ParkLotsType = {
    id: number,
    location: string,
    name: string,
    parking_slots: {
        id: number,
        lotId: number,
        slot_name: string,
    }[]
}

type formType = {
    lotName: string,
    lotLoc: string,
    Numslots: number
}

export default function ManageLots() {
    const [ parkLots, setParkLots ] = useState<ParkLotsType[] | null>(null)
    const [ showLotForm, setShowLotForm ] = useState(false);
    const { register, handleSubmit, formState: { isSubmitting, errors }, reset } = useForm<formType>(); 
    
    const fetchLots = async () => {
        const { data: lotsData, error } = await supabase
        .from("parking_lots")
        .select(`
            id,
            name,
            location,
            parking_slots (lotId,id,slot_name)
        `)
        .order('id', { ascending: true })

        if(error) {
            toast.error(`Error fetching lots ${error.message}`)
        } else {
            setParkLots(lotsData)
        }
    }

    useEffect(() => {
        fetchLots();
    }, [])

    const onSubmit = async (data: formType) => {
        const { Numslots, lotLoc, lotName } = data;
        let newLotId = 0;

        const { data: newLotData, error: newLotError } = await supabase
        .from('parking_lots')
        .insert([
            { name: lotName, location: lotLoc },
        ])
        .select()
        .single()

        if( newLotError ) {
            toast.error(`Error creating new Lot ${newLotError.message}`)
            return
        } else {
            newLotId = newLotData.id
        }
        console.log("newLotId: ",newLotId)

        const letters = "ABCDEFG";
        const results: string[] = [];
        const num = Number(Numslots);
        let row = 0
        let count = 0;

        for(let i = count; i < num; i+=3) {
            for(let j=1; j <= 3 && count < num; j++) {
                results.push(`${letters[row]}${j}`)
                count++;
            }
            row++
        }

        const slotsData = results.map((result) => ({
            lotId: newLotId,
            slot_name: result,
            status: "Available"
        }))

        
        const { error: newSlotError } = await supabase
        .from('parking_slots')
        .insert(slotsData)
        .select()

        if ( newSlotError) {
            toast.error(`Error creating slots ${newSlotError}`)
        } else {
            toast.success("Parking lot and slots created")
            fetchLots();
            reset();
            setShowLotForm(false);
        }
        
        // console.log("newSlotData", newSlotData)
        
        // setParkLots(...Item, {id: newLotId, name: lotName, location: lotLoc})
    }
    // console.log("parkLots ", parkLots)

    return (
        <>
        <Header
        title="Manage Parking Slots" />
        <div className="m-[3em]">
            <div className="new_lot_wrap mb-8">
                <Button onClick={() => setShowLotForm(!showLotForm)}>Add New Parking Lot</Button>
                {showLotForm &&
                    <form onSubmit={handleSubmit(onSubmit)} className="mt-4 grid grid-cols-4 gap-2">
                        <div className="flex flex-col gap-2">
                            <Label>Parking Lot Name</Label>
                            <Input
                            type="text"
                            {...register("lotName", {required: "Lot Name is required"})} />
                            {errors.lotName && <p className="text-[14px] text-[red]">{errors.lotName.message}</p>}
                        </div>
                        <div className="flex flex-col gap-2">
                            <Label>Parking Lot Location</Label>
                            <Input
                            type="text"
                            {...register("lotLoc", {required: "Lot Location is required"})} />
                            {errors.lotLoc && <p className="text-[14px] text-[red]">{errors.lotLoc.message}</p>}
                        </div>
                        <div className="flex flex-col gap-2">
                            <Label>No. of Slots</Label>
                            <Input
                            type="number"
                            {...register("Numslots", {
                                required: "Slots quantity is required",
                                min: {
                                    value: 1,
                                    message: "Value must be greater than 0"
                                },
                                max: {
                                    value: 21,
                                    message: "Value must be less than 22"
                                }
                            })} />
                            {errors.Numslots && <p className="text-[14px] text-[red]">{errors.Numslots.message}</p>}
                        </div>
                        <div className="flex flex-col gap-2 justify-end">
                            <Button type="submit" disabled={isSubmitting}>
                                {isSubmitting ? 'Submitting...' : 'Submit'}
                            </Button>
                        </div>
                    </form>
                }
            </div>
            {parkLots ? (
                <>
                <h3 className="text-lg font-bold mb-2">Parking Lots</h3>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead></TableHead>
                            <TableHead>Name</TableHead>
                            <TableHead>Location</TableHead>
                            <TableHead>No. of Parking Slot</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {parkLots.length ? 
                            parkLots.map((data:ParkLotsType, index:number) =>
                                <TableRow key={data.id}>
                                    <TableCell>{index + 1 }</TableCell>
                                    <TableCell>{data?.name ?? "No Parking Lot"}</TableCell>
                                    <TableCell>{data?.location}</TableCell>
                                    <TableCell>{data?.parking_slots.length}</TableCell>
                                </TableRow>
                            
                        ) : (
                            <TableRow>
                                <TableCell colSpan={4}>
                                    <p className="text-center">No Parking Slots</p>
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
                </>
            ) : (
                <p>Fetching Data...</p>
            )}
        </div>
        </>
    )
}