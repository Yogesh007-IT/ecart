"use client";
import { useEffect, useState } from "react";
import api from "../services/api";
import { ChevronsUpDown, Check } from "lucide-react";
import { Button } from "./button.jsx";
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
} from "./command.jsx";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "./popover.jsx";
import { cn } from "../lib/utils";

export default function AttributeValueForm({ initialData, onSubmit, onCancel }) {
    const [form, setForm] = useState({
        attributeId: "",
        value: "",
        displayValue: "",
        colorCode: "",
    });

    const [attributes, setAttributes] = useState([]);
    const [open, setOpen] = useState(false);
    const [enableColor, setEnableColor] = useState(false); // ✅ checkbox control

    useEffect(() => {
        fetchAttributes();
        if (initialData) {
            setForm(initialData);
            if (initialData.colorCode) setEnableColor(true);
        }
    }, [initialData]);

    const fetchAttributes = async () => {
        try {
            const res = await api.get("/attributes");
            setAttributes(res.data);
        } catch (err) {
            console.error("Failed to load attributes:", err);
        }
    };

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        const finalForm = {
            ...form,
            colorCode: enableColor ? form.colorCode : null, // ✅ null if disabled
        };

        onSubmit(finalForm);
    };

    return (
        <form
            onSubmit={handleSubmit}
            className="space-y-3 bg-white p-4 rounded shadow-md border"
        >
            {/* ✅ Attribute dropdown */}
            <div>
                <label className="block text-sm font-medium mb-1">Attribute</label>
                <Popover open={open} onOpenChange={setOpen}>
                    <PopoverTrigger asChild>
                        <Button
                            variant="outline"
                            role="combobox"
                            className="w-full justify-between"
                        >
                            {form.attributeId
                                ? attributes.find((a) => a.id === Number(form.attributeId))
                                    ?.displayName
                                : "Select attribute..."}
                            <ChevronsUpDown className="opacity-50" />
                        </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-full p-0">
                        <Command>
                            <CommandInput placeholder="Search attribute..." />
                            <CommandEmpty>No attribute found.</CommandEmpty>
                            <CommandGroup>
                                {attributes.map((attr) => (
                                    <CommandItem
                                        key={attr.id}
                                        value={attr.displayName}
                                        onSelect={() => {
                                            setForm({
                                                ...form,
                                                attributeId: attr.id,
                                            });
                                            setOpen(false);
                                        }}
                                    >
                                        <Check
                                            className={cn(
                                                "mr-2 h-4 w-4",
                                                form.attributeId == attr.id
                                                    ? "opacity-100"
                                                    : "opacity-0"
                                            )}
                                        />
                                        {attr.displayName} ({attr.name})
                                    </CommandItem>
                                ))}
                            </CommandGroup>
                        </Command>
                    </PopoverContent>
                </Popover>
            </div>

            {/* ✅ Value */}
            <div>
                <label className="block text-sm font-medium mb-1">Value</label>
                <input
                    type="text"
                    name="value"
                    value={form.value}
                    onChange={handleChange}
                    className="w-full border rounded p-2"
                    required
                />
            </div>

            {/* ✅ Display Value */}
            <div>
                <label className="block text-sm font-medium mb-1">Display Value</label>
                <input
                    type="text"
                    name="displayValue"
                    value={form.displayValue}
                    onChange={handleChange}
                    className="w-full border rounded p-2"
                    required
                />
            </div>

            {/* ✅ Color Code + Enable Checkbox in one line */}
            <div>
                <label className="block text-sm font-medium mb-1">Color Code</label>
                <div className="flex items-center gap-3">
                    <input
                        type="color"
                        name="colorCode"
                        value={form.colorCode || "#000000"}
                        onChange={handleChange}
                        disabled={!enableColor}
                        className={`border rounded h-10 w-12 cursor-pointer ${
                            !enableColor ? "opacity-50 cursor-not-allowed" : ""
                        }`}
                    />
                    <label className="flex items-center gap-2 text-sm font-medium">
                        <input
                            type="checkbox"
                            checked={enableColor}
                            onChange={(e) => {
                                setEnableColor(e.target.checked);
                                if (!e.target.checked) {
                                    setForm({ ...form, colorCode: "" });
                                }
                            }}
                            className="h-4 w-4"
                        />
                        Enable Color
                    </label>
                </div>
            </div>

            {/* ✅ Buttons */}
            <div className="flex justify-end gap-2 pt-2">
                <button
                    type="button"
                    onClick={onCancel}
                    className="px-3 py-1 bg-gray-300 rounded hover:bg-gray-400"
                >
                    Cancel
                </button>
                <button
                    type="submit"
                    className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700"
                >
                    {initialData ? "Update" : "Create"}
                </button>
            </div>
        </form>
    );
}
