import { forwardRef } from "react";
import type { SlotsType } from "./ParkingSlots";

type SlotBoxProps = {
  data: SlotsType;
} & React.HTMLAttributes<HTMLDivElement>;

const ParkingSlotBox = forwardRef<HTMLDivElement, SlotBoxProps>(
    ({ data, className, ...props }, ref) => {
        let bgColor = "bg-green-800";

        if (data.status === "Reserved") {
        bgColor = "bg-yellow-500";
        } else if (data.status === "Booked") {
        bgColor = "bg-red-500";
        }

        return (
            <div
            ref={ref}
            className={`slot-box overflow-hidden cursor-pointer hover:bg-secondary ${className ?? ""}`}
            {...props} >
                <div
                className={`${bgColor} rounded-tl-sm rounded-tr-sm text-white h-10 flex items-center justify-center`} >
                    {data.status}
                </div>
                <div className="slot-name h-10 flex items-center justify-center border">
                    {data.slot_name}
                </div>
            </div>
        );
    }
);

ParkingSlotBox.displayName = "ParkingSlotBox";

export default ParkingSlotBox;
