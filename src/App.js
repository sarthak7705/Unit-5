import React, { useMemo, useState } from "react";

// Human-designed, accessible, and polished marks entry UI using Tailwind CSS.
// Drop this file into a create-react-app or Vite project with Tailwind configured.

export default function App() {
  const DEFAULT_SUBJECTS = [
    { id: 1, name: "Subject 1" },
    { id: 2, name: "Subject 2" },
    { id: 3, name: "Subject 3" },
    { id: 4, name: "Subject 4" },
  ];

  const [maxMSE, setMaxMSE] = useState(30);
  const [maxESE, setMaxESE] = useState(70);
  const [subjects, setSubjects] = useState(
    DEFAULT_SUBJECTS.map((s) => ({ ...s, mse: "", ese: "" }))
  );

  const clampNumber = (value) => {
    if (value === "" || value === null || isNaN(Number(value))) return "";
    return Number(value);
  };

  const updateSubject = (id, field, value) => {
    setSubjects((prev) =>
      prev.map((s) => (s.id === id ? { ...s, [field]: value } : s))
    );
  };

  const computeWeighted = (mse, ese) => {
    const mseN = clampNumber(mse);
    const eseN = clampNumber(ese);
    if (mse === "" && ese === "") return "";
    const msePart = mse === "" || maxMSE <= 0 ? 0 : (mseN / maxMSE) * 30;
    const esePart = ese === "" || maxESE <= 0 ? 0 : (eseN / maxESE) * 70;
    return Math.round((msePart + esePart) * 100) / 100;
  };

  const validateValue = (value, max) => {
    if (value === "") return { ok: true, message: "" };
    const n = Number(value);
    if (isNaN(n)) return { ok: false, message: "Must be a number" };
    if (n < 0) return { ok: false, message: "Cannot be negative" };
    if (n > max) return { ok: false, message: `Max ${max}` };
    return { ok: true, message: "" };
  };

  const summary = useMemo(() => {
    let total = 0;
    let invalidRows = [];
    subjects.forEach((s) => {
      const mseVal = s.mse;
      const eseVal = s.ese;
      if (mseVal !== "" || eseVal !== "") {
        const wt = computeWeighted(mseVal, eseVal);
        if (wt === "") invalidRows.push(s.id);
        else total += wt;
      }
    });
    const totalOutOf400 = Math.round(total * 100) / 100;
    const avg = Math.round((totalOutOf400 / subjects.length) * 100) / 100;
    return { totalOutOf400, averageOutOf100: avg, invalidRows };
  }, [subjects, maxMSE, maxESE]);

  const resetAll = () =>
    setSubjects(DEFAULT_SUBJECTS.map((s) => ({ ...s, mse: "", ese: "" })));

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <header className="mb-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-semibold text-slate-800">
                Marks Entry — MSE (30%) + ESE (70%)
              </h1>
            </div>

            <div className="text-right">
              <div className="inline-flex items-center gap-2 rounded-md bg-white px-3 py-2 shadow-sm">
                <div className="text-xs text-slate-500">MSE max</div>
                <input
                  aria-label="MSE maximum"
                  type="number"
                  min={1}
                  value={maxMSE}
                  onChange={(e) => setMaxMSE(Number(e.target.value) > 0 ? Number(e.target.value) : 1)}
                  className="w-20 text-sm rounded-md border-slate-200 shadow-inner px-2 py-1"
                />
                <div className="w-px bg-slate-200 h-6" />
                <div className="text-xs text-slate-500">ESE max</div>
                <input
                  aria-label="ESE maximum"
                  type="number"
                  min={1}
                  value={maxESE}
                  onChange={(e) => setMaxESE(Number(e.target.value) > 0 ? Number(e.target.value) : 1)}
                  className="w-20 text-sm rounded-md border-slate-200 shadow-inner px-2 py-1"
                />
              </div>

              <div className="mt-2 flex gap-2 justify-end">
                <button
                  onClick={resetAll}
                  className="rounded-md bg-white px-3 py-1.5 text-sm shadow hover:shadow-md"
                >
                  Reset
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* Card */}
        <section className="bg-white rounded-2xl shadow p-6">
          <div className="grid grid-cols-12 gap-4 items-center font-medium text-slate-600 border-b pb-3 mb-4">
            <div className="col-span-5">Subject</div>
            <div className="col-span-2 text-center">MSE</div>
            <div className="col-span-2 text-center">ESE</div>
            <div className="col-span-3 text-right">Weighted (out of 100)</div>
          </div>

          <div className="space-y-3">
            {subjects.map((s) => {
              const mseValidation = validateValue(s.mse, maxMSE);
              const eseValidation = validateValue(s.ese, maxESE);
              const weighted = computeWeighted(s.mse, s.ese);

              return (
                <div key={s.id} className="grid grid-cols-12 gap-4 items-center">
                  <div className="col-span-5">
                    <input
                      value={s.name}
                      onChange={(e) =>
                        setSubjects((prev) => prev.map((x) => (x.id === s.id ? { ...x, name: e.target.value } : x)))
                      }
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-200"
                    />
                  </div>

                  <div className="col-span-2">
                    <div className="relative">
                      <input
                        aria-label={`MSE for ${s.name}`}
                        type="number"
                        min={0}
                        max={maxMSE}
                        placeholder={`0 / ${maxMSE}`}
                        value={s.mse}
                        onChange={(e) => updateSubject(s.id, "mse", e.target.value)}
                        className={`w-full rounded-lg border px-3 py-2 text-center text-sm focus:outline-none ${mseValidation.ok ? "border-slate-200" : "border-rose-400"}`}
                      />
                      {!mseValidation.ok && (
                        <div className="text-rose-500 text-xs mt-1 absolute left-0 -bottom-5">{mseValidation.message}</div>
                      )}
                    </div>
                  </div>

                  <div className="col-span-2">
                    <div className="relative">
                      <input
                        aria-label={`ESE for ${s.name}`}
                        type="number"
                        min={0}
                        max={maxESE}
                        placeholder={`0 / ${maxESE}`}
                        value={s.ese}
                        onChange={(e) => updateSubject(s.id, "ese", e.target.value)}
                        className={`w-full rounded-lg border px-3 py-2 text-center text-sm focus:outline-none ${eseValidation.ok ? "border-slate-200" : "border-rose-400"}`}
                      />
                      {!eseValidation.ok && (
                        <div className="text-rose-500 text-xs mt-1 absolute left-0 -bottom-5">{eseValidation.message}</div>
                      )}
                    </div>
                  </div>

                  <div className="col-span-3 text-right">
                    {weighted === "" ? (
                      <span className="text-slate-400">—</span>
                    ) : (
                      <div className="inline-flex items-baseline gap-2">
                        <span className="text-lg font-semibold text-slate-800">{weighted}</span>
                        <span className="text-sm text-slate-500">/ 100</span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Summary */}
          <div className="mt-6 border-t pt-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-medium text-slate-800">Summary</h3>
              <p className="text-sm text-slate-500 mt-1">Total (sum of weighted marks across {subjects.length} subjects): <strong className="text-slate-800">{summary.totalOutOf400} / 400</strong></p>
              <p className="text-sm text-slate-500">Average (per subject): <strong className="text-slate-800">{summary.averageOutOf100} / 100</strong></p>
              <p className="text-xs text-slate-400 mt-1">Calculation: (MSE / MSE_max) × 30 + (ESE / ESE_max) × 70</p>

              {summary.invalidRows.length > 0 && (
                <p className="text-rose-600 text-sm mt-2">Some rows incomplete/invalid: {summary.invalidRows.join(", ")}</p>
              )}
            </div>

            {/* Actions removed as requested */}
          </div>
        </section>

      </div>
    </div>
  );
}
