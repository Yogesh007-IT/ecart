"use client";
import { useEffect, useState } from "react";
import api from "../services/api";
import { Button } from "./button.jsx";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "./popover.jsx";
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
} from "./command.jsx";
import { X, ChevronsUpDown, Check } from "lucide-react";
import { cn } from "../lib/utils";

export default function VariantAttributeForm({ onCreated }) {
    const [variants, setVariants] = useState([]);
    const [attributeValues, setAttributeValues] = useState([]);
    const [attributes, setAttributes] = useState([]);
    const [selectedVariant, setSelectedVariant] = useState("");
    const [selectedValues, setSelectedValues] = useState([]);
    const [open, setOpen] = useState(false);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        const vRes = await api.get("/product-variants");
        const avRes = await api.get("/attribute-values");
        const aRes = await api.get("/attributes");

        setVariants(vRes.data);
        setAttributeValues(avRes.data);
        setAttributes(aRes.data);
    };

    const getAttributeName = (attributeId) => {
        const attr = attributes.find((a) => a.id === attributeId);
        return attr ? attr.displayName : "Unknown";
    };

    const handleSelectValue = (id) => {
        setSelectedValues((prev) =>
            prev.includes(id)
                ? prev.filter((x) => x !== id)
                : [...prev, id]
        );
        setOpen(false);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!selectedVariant) return alert("Select a variant");
        if (selectedValues.length === 0)
            return alert("Select at least one attribute value");

        for (let attrValId of selectedValues) {
            await api.post("/variant-attributes", {
                variantId: selectedVariant,
                attributeValueId: attrValId,
            });
        }

        alert("Variant attributes linked successfully!");
        onCreated?.();
        setSelectedValues([]);
    };

    return (
        <div className="p-4 border rounded-xl shadow-md bg-white">
            <h2 className="text-xl font-semibold mb-3">
                Add Variant Attributes
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
                {/* Variant Dropdown */}
                <div>
                    <label className="block text-sm font-medium mb-1">
                        Select Variant:
                    </label>
                    <select
                        value={selectedVariant}
                        onChange={(e) => setSelectedVariant(e.target.value)}
                        className="border rounded-lg px-3 py-2 w-full"
                    >
                        <option value="">Select</option>
                        {variants.map((v) => (
                            <option key={v.id} value={v.id}>
                                {v.name}
                                {v.color ? ` – ${v.color}` : ""}
                                {v.size ? ` / ${v.size}` : ""}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Attribute Value Searchable Selector */}
                <div>
                    <label className="block text-sm font-medium mb-1">
                        Select Attribute Values:
                    </label>

                    {/* Selected badges */}
                    <div className="flex flex-wrap gap-2 mb-2">
                        {selectedValues.map((id) => {
                            const val = attributeValues.find((v) => v.id === id);
                            return (
                                <span
                                    key={id}
                                    className="flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-800 text-sm rounded-full"
                                >
                                    {getAttributeName(val.attributeId)}: {val.displayValue}
                                    {val.colorCode && (
                                        <span
                                            className="inline-block ml-1 w-3 h-3 rounded-full border"
                                            style={{ backgroundColor: val.colorCode }}
                                        ></span>
                                    )}
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setSelectedValues((prev) =>
                                                prev.filter((x) => x !== id)
                                            )
                                        }
                                    >
                                        <X size={14} className="ml-1 text-blue-700" />
                                    </button>
                                </span>
                            );
                        })}
                    </div>

                    {/* Popover search select */}
                    <Popover open={open} onOpenChange={setOpen}>
                        <PopoverTrigger asChild>
                            <Button
                                variant="outline"
                                role="combobox"
                                className="w-full justify-between"
                            >
                                {selectedValues.length > 0
                                    ? "Add more attribute values"
                                    : "Search and select attribute values..."}
                                <ChevronsUpDown className="opacity-50" />
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-full p-0">
                            <Command>
                                <CommandInput placeholder="Search attributes..." />
                                <CommandEmpty>No attribute found.</CommandEmpty>
                                <CommandGroup>
                                    {attributeValues.map((a) => (
                                        <CommandItem
                                            key={a.id}
                                            value={`${getAttributeName(a.attributeId)}: ${a.displayValue}`}
                                            onSelect={() => handleSelectValue(a.id)}
                                        >
                                            <Check
                                                className={cn(
                                                    "mr-2 h-4 w-4",
                                                    selectedValues.includes(a.id)
                                                        ? "opacity-100"
                                                        : "opacity-0"
                                                )}
                                            />
                                            <span>
                                                <strong>{getAttributeName(a.attributeId)}:</strong>{" "}
                                                {a.displayValue}
                                            </span>
                                            {a.colorCode && (
                                                <span
                                                    className="inline-block ml-2 w-4 h-4 rounded-full border"
                                                    style={{ backgroundColor: a.colorCode }}
                                                ></span>
                                            )}
                                        </CommandItem>
                                    ))}
                                </CommandGroup>
                            </Command>
                        </PopoverContent>
                    </Popover>
                </div>

                {/* Save Button */}
                <Button type="submit" className="w-full">
                    Save
                </Button>
            </form>
        </div>
    );
}
