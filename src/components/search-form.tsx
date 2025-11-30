"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

const inputBase =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-base text-slate-800 shadow-sm focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-100";

type SearchFormProps = {
  defaultCity?: string;
  defaultSpeciality?: string;
  cities?: string[];
  specialities?: string[];
  compact?: boolean;
};

export function SearchForm({
  defaultCity = "",
  defaultSpeciality = "",
  cities = [],
  specialities = [],
  compact = false,
}: SearchFormProps) {
  const router = useRouter();
  const [city, setCity] = useState(defaultCity);
  const [speciality, setSpeciality] = useState(defaultSpeciality);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const params = new URLSearchParams();
    if (city.trim()) params.set("city", city.trim());
    if (speciality.trim()) params.set("speciality", speciality.trim());

    const query = params.toString();
    router.push(`/clinics${query ? `?${query}` : ""}`);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={`grid gap-4 ${compact ? "md:grid-cols-[1fr_1fr_auto]" : "md:grid-cols-3"}`}
    >
      <div>
        <label className="mb-2 block text-sm font-semibold text-slate-600" htmlFor="city">
          City
        </label>
        <input
          id="city"
          name="city"
          list="city-options"
          placeholder="e.g. Seattle"
          className={inputBase}
          value={city}
          onChange={(event) => setCity(event.target.value)}
        />
        {!!cities.length && (
          <datalist id="city-options">
            {cities.map((option) => (
              <option key={option} value={option} />
            ))}
          </datalist>
        )}
      </div>
      <div>
        <label className="mb-2 block text-sm font-semibold text-slate-600" htmlFor="speciality">
          Speciality
        </label>
        <input
          id="speciality"
          name="speciality"
          list="speciality-options"
          placeholder="e.g. Cardiology"
          className={inputBase}
          value={speciality}
          onChange={(event) => setSpeciality(event.target.value)}
        />
        {!!specialities.length && (
          <datalist id="speciality-options">
            {specialities.map((option) => (
              <option key={option} value={option} />
            ))}
          </datalist>
        )}
      </div>
      <div className="flex items-end">
        <button
          type="submit"
          className="w-full rounded-xl bg-sky-600 px-6 py-3 text-center text-base font-semibold text-white shadow-lg shadow-sky-200 transition hover:bg-sky-700"
        >
          Search
        </button>
      </div>
    </form>
  );
}
