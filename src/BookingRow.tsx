import { useState } from "react";
import { Button } from "./components/ui/button";
import { TableCell, TableRow } from "./components/ui/table";
import type { bookingDataType } from "./ManageBookings";
import { useForm } from "react-hook-form";
import { Input } from "./components/ui/input";
import { supabase } from "./SupabaseClient";
import { toast } from "sonner";
import { SelectContent, Select, SelectItem, SelectTrigger, SelectValue } from "./components/ui/select";

type lotsDataType = {
    id: number,
    name: string,
    parking_slots: {
        id: number,
        slot_name: string
    }[]
}

type FormDataType = {
    lot_change: string,
    slot_change: string,
    bookingTime_change: string,
    BookingTimeEnd_change: string
}

export default function BookingRow({ data, index, onSuccessfullSubmit }: {data:bookingDataType, index: number, onSuccessfullSubmit: () =>void}) {
    const [ enableEdit, setEnableEdit ] = useState(false);
    const [ lotsData, setLotsData ] = useState<lotsDataType[] | null>(null);
    const { handleSubmit, register, setValue } = useForm({
        defaultValues: {
            lot_change: String(data?.parking_lots?.id),
            slot_change: String(data?.parking_slots?.id),
            bookingTime_change: data?.bookingTime ? formatDateTime(data.bookingTime) : "",
            BookingTimeEnd_change: data?.BookingTimeEnd ? formatDateTime(data.BookingTimeEnd) : ""
        }
    });

    const [ selectedLotID, setSelectedLotID ] = useState<string | null>(String(data?.parking_lots?.id))
    const [ selectedSlotID, setSelectedSlotID ] = useState<string | null>(String(data?.parking_slots?.id))

    function formatDateTime(dateString: string) {
        if (!dateString) return "";
        return dateString.slice(0, 16); 
    }

    const handleEdit = () => {
        setEnableEdit(!enableEdit);

        const fetchLots = async () => {
            const { data: lots, error } = await supabase
            .from("parking_lots")
            .select(`
                id,
                name,
                parking_slots!inner (id, slot_name)    
            `)
            .eq("parking_slots.status", "Available")

            if(error) {
                toast.error(`Error fetching lots ${error.message}`)
            } else {
                console.log(lots);
                setLotsData(lots);
            }
        }
        fetchLots();
    }
    
    const onSubmit = async (formdata: FormDataType) => {
        console.log(formdata);
        const { lot_change, slot_change, bookingTime_change, BookingTimeEnd_change } = formdata;

        const { error: UpdError } = await supabase
        .from('bookings')
        .update({ lotId: Number(lot_change), slotId: Number(slot_change), bookingTime: bookingTime_change, BookingTimeEnd: BookingTimeEnd_change })
        .eq('id', data?.id)
        .select()

        if(UpdError) {
            toast.error(`Error updating booking ${UpdError.message}`)
        } else {
            // console.log(UpdData);

            const { error: oldSlotError } = await supabase
            .from('parking_slots')
            .update({ status: "Available" })
            .eq('id', data?.parking_slots.id)
            .select()

            if(oldSlotError) {
                toast.error(`Error Updating old slot status ${oldSlotError.message}`)
                return
            }

            const { error: newSlotError } = await supabase
            .from('parking_slots')
            .update({ status: "Reserved" })
            .eq('id', slot_change)
            .select()

            if(newSlotError) {
                toast.error(`Error Updating new slot status ${newSlotError.message}`)
                return
            }

            toast.success("Booking Updated Successfully!");
            setEnableEdit(false);
            onSuccessfullSubmit()
        }                
    }

    const handleCancel = async () => {
        const { error: DelError } = await supabase
        .from('bookings')
        .update({ status: 'cancelled' })
        .eq('id', data?.id)
        .select()

        if(DelError) {
            toast.error(DelError.message)
            return;
        } else {
            const { error: updSlotError } = await supabase
            .from("parking_slots")
            .update({ status: "Available" })
            .eq("id", data?.parking_slots?.id)

            if(updSlotError) {
                toast.error(updSlotError.message);
                return
            }

            toast.success("Booking Cancelled Succesfully!");
            onSuccessfullSubmit();
        }
    }

    return (
        
            <TableRow key={data.id}>
                <TableCell>{index + 1 }</TableCell>
                <TableCell>{data?.profiles?.name}</TableCell>
                <TableCell>{data?.profiles?.phone}</TableCell>
                <TableCell>{data?.id}</TableCell>
                <TableCell>
                    {enableEdit ? (
                    <>
                    {/* Example Input */}
                    {/* 
                    <Input 
                        type="text"
                        defaultValue={data?.parking_lots?.name}
                        {...register("lot_change", { required: "Field is required" })} 
                    /> 
                    */}
                    <Select
                        value={selectedLotID || undefined}
                        onValueChange={(value) => {
                            setSelectedLotID(value)
                            setValue("lot_change", value, { shouldValidate: true})
                        }}
                    >
                        <SelectTrigger>
                            <SelectValue placeholder="Select Lot" />
                        </SelectTrigger>
                        <SelectContent className="bg-white">
                            {lotsData?.map(lot => 
                                <SelectItem key={lot.id} value={String(lot.id)}>{lot.name}</SelectItem>
                            )}
                        </SelectContent>
                    </Select>
                    </>
                ) : (
                    data?.parking_lots?.name
                )}
                </TableCell>
                <TableCell>
                    {enableEdit ? (
                        <>
                        {/* ? <Input 
                        type="text"
                        defaultValue={data?.parking_slots?.slot_name}
                        {...register("slot_change", {required: "Field is required"})} />*/}
                        <Select
                        value={selectedSlotID || undefined}
                        onValueChange={(value) => {
                            setSelectedSlotID(value)
                            setValue("slot_change", value, { shouldValidate: true } )
                        }}>
                            <SelectTrigger>
                                <SelectValue placeholder="Select Slot" />
                            </SelectTrigger>
                            <SelectContent className="bg-white">
                                {lotsData?.find((lot) => lot.id.toString() === selectedLotID)
                                ?.parking_slots.map(slot =>
                                    <SelectItem key={slot.id} value={String(slot.id)}>{slot.slot_name}</SelectItem>
                                )
                                }
                            </SelectContent>
                        </Select>
                        </>
                    ) : (
                        data?.parking_slots?.slot_name
                    )
                    }
                </TableCell>
                <TableCell>
                    {enableEdit 
                    ? <Input 
                    type="datetime-local"
                    // defaultValue={data?.bookingTime ? formatDateTime(data?.bookingTime) : ""}
                    {...register("bookingTime_change", {required: "Field is required"})} />
                    : data?.bookingTime}
                </TableCell>
                <TableCell>
                    {enableEdit 
                    ? <Input 
                    type="datetime-local"
                    // defaultValue={data?.BookingTimeEnd ? formatDateTime(data?.BookingTimeEnd) : ''}
                    {...register("BookingTimeEnd_change", {required: "Field is required"})} />
                    : data?.BookingTimeEnd}
                </TableCell>
                <TableCell>
                    {data?.status === 'active' 
                    ? <Button onClick={() => handleCancel()}>Cancel Booking</Button>
                    : data?.status
                    }
                </TableCell>
                <TableCell>
                    {data?.status === 'active' && (
                        enableEdit 
                        ? <Button variant="link" className="cursor-pointer" onClick={handleSubmit(onSubmit)}>Save</Button> 
                        : <Button variant="link" className="cursor-pointer" onClick={() => handleEdit()}>Edit</Button>
                    )}
                </TableCell>
            </TableRow>
    )
}