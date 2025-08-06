import { Sheet, SheetTrigger, SheetContent, SheetHeader, SheetTitle } from "./components/ui/sheet";
import ParkingSlotBox from "./ParkingSlotBox";
import { useForm } from "react-hook-form";
import { useState } from "react";
import { Button } from "./components/ui/button";
import { Label } from "./components/ui/label";
import { Input } from "./components/ui/input";
import type { SlotsType } from "./ParkingSlots";
import { supabase } from "./SupabaseClient";
import { toast } from "sonner";

type FormType = {
    fromTime: string
    toTime: string
}

export default function SlotSheet(
    {slot, lotId, userId, onUpdate}: 
    {slot:SlotsType, lotId: number, userId?: string, onUpdate: (slotId: number, statusUpd: string) => void}
) {
    const { register, watch, handleSubmit, formState: {isSubmitting, errors} } = useForm<FormType>();
    const [ showform, setShowform ] = useState(false);
    
    const getLocalISO = () => {
        const now = new Date();
        const tzOffsetMs = now.getTimezoneOffset() * 60000;
        const localISOTime = new Date(now.getTime() - tzOffsetMs)
            .toISOString()
            .slice(0, 16);
        return localISOTime;
    };
    const fromTime = watch("fromTime");

    const onSubmit = async (data: FormType) => {
        console.log(data)
        // const formdata = {
        //     lotId: lotId,
        //     userId: userId,
        //     slotId: slot.id,
        //     bookingTime: data.date_time,
        // }

        const { error } = await supabase
        .from('bookings')
        .insert([
            { 
                lotId: lotId,
                slotId: slot.id, 
                userId: userId,
                bookingTime: data.fromTime,
                BookingTimeEnd: data.toTime
            },
        ])
        .select()
        
        if(error) {
            toast.error(error.message)
            return
        }

        const { error: updateError } = await supabase
        .from("parking_slots")
        .update({ status: "Reserved" })
        .eq("id", slot.id);

        if (updateError) {
            toast.error("Failed to update slot status: " + updateError.message);
            return;
        }
        onUpdate(slot.id, "Reserved")
        toast.success("Booking Confirmed");
    }

    return (
        <Sheet onOpenChange={() => setShowform(false)}>
            <SheetTrigger asChild>
                <ParkingSlotBox data={slot} />
            </SheetTrigger>
            <SheetContent side="right">
                <SheetHeader>
                    <SheetTitle className="mb-5">Slot Details</SheetTitle>
                </SheetHeader>
                <div className="p-4">
                    <div className="mb-2"><strong>Slot ID:</strong> {slot.id}</div>
                    <div className="mb-2"><strong>Slot Name:</strong> {slot.slot_name}</div>
                    <div><strong>Status:</strong> {slot.status}</div>
                    {slot.status === "Available" && (
                        <Button 
                        variant="default" 
                        className="mt-3"
                        onClick={() => setShowform(true)}>
                            Generate Ticket
                        </Button>
                    )}
                    {showform && (
                        <form onSubmit={handleSubmit(onSubmit)} className="space-y-3 mt-4 pt-4 border-t">
                            <div className="grid gap-3">
                                <Label>Select From Date and Time</Label>
                                <Input
                                type="datetime-local"
                                {...register("fromTime", {
                                    required: "Field is required",
                                    validate: value => {
                                    const selected = new Date(value);
                                    const now = new Date();
                                    return selected > now || "Select a future time";
                                    }
                                })}
                                min={getLocalISO()}
                                />
                                {errors.fromTime && <p>{errors.fromTime.message}</p>}
                            </div>
                            <div className="grid gap-3">
                                <Label>Select To Date and Time</Label>
                                <Input
                                type="datetime-local"
                                {...register("toTime", {
                                    required: "Field is required",
                                    validate: value => {
                                    const from = new Date(fromTime);
                                    const to = new Date(value);
                                    return to > from || "End time must be after start time";
                                    }
                                })}
                                />
                                {errors.toTime && <p>{errors.toTime.message}</p>}
                            </div>
                            <div className="flex flex-col gap-3">
                                <Button type="submit" className="w-full" disabled={isSubmitting}>
                                    {isSubmitting ? 'Submitting...' : 'Submit'}
                                </Button>
                            </div>
                        </form>
                    )}
                </div>
            </SheetContent>
        </Sheet>
    )
    
}