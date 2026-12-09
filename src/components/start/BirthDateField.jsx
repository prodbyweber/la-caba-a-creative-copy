import React from "react";
import { CalendarDays } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { MIN_AGE } from "@/lib/admissionScreens";
import { ageFromBirthDate } from "@/lib/startForm";

const toISO = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(
    date.getDate()
  ).padStart(2, "0")}`;

/** Fecha de nacimiento con calendario, edad calculada y aviso si no llega a 18. */
export default function BirthDateField({ value, onChange }) {
  const age = ageFromBirthDate(value);
  const date = value ? new Date(`${value}T12:00:00`) : null;

  return (
    <div className="sf-field">
      <span className="sf-label" id="sf-birth-label">
        Fecha de nacimiento
      </span>
      <Popover>
        <PopoverTrigger asChild>
          <button
            type="button"
            className={`sf-date${value ? "" : " is-empty"}`}
            aria-labelledby="sf-birth-label"
            aria-describedby="sf-birth-age"
          >
            <span>
              {date
                ? date.toLocaleDateString("es-ES", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })
                : "Elige tu fecha de nacimiento"}
            </span>
            <CalendarDays size={17} aria-hidden="true" />
          </button>
        </PopoverTrigger>
        <PopoverContent align="start" sideOffset={8} className="sf-cal">
          <Calendar
            mode="single"
            selected={date}
            defaultMonth={date || new Date(2000, 0, 1)}
            onSelect={(picked) => picked && onChange(toISO(picked))}
            captionLayout="dropdown"
            fromYear={1940}
            toYear={new Date().getFullYear()}
            disabled={[{ after: new Date() }, { before: new Date(1900, 0, 1) }]}
            classNames={{
              caption_dropdowns: "sf-cal__dropdowns",
              dropdown: "sf-cal__select",
              head_cell: "sf-cal__head",
              day: "sf-cal__day",
              day_selected: "sf-cal__day--on",
              day_today: "sf-cal__day--today",
              day_outside: "sf-cal__day--outside",
              nav_button: "sf-cal__nav",
            }}
          />
        </PopoverContent>
      </Popover>
      <p
        id="sf-birth-age"
        className={`sf-age${age !== null && age < MIN_AGE ? " sf-age--bad" : ""}`}
      >
        {age === null
          ? ""
          : age < MIN_AGE
            ? `Tienes ${age} años: debes tener al menos ${MIN_AGE} para continuar.`
            : `Tienes ${age} años.`}
      </p>
    </div>
  );
}