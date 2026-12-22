import { Check } from "lucide-react";

type ColorPickerProps = {
  selectedColor: string;
  onSelect: (color: string) => void;
};

const colors = [
  { name: "Pink", value: "#FF8F8D" },
  { name: "Peach", value: "#FFAD89" },
  { name: "Yellow", value: "#FFDA74" },
  { name: "Mint", value: "#85D8B6" },
  { name: "Blue", value: "#8CC6FA" },
  { name: "Lavender", value: "#AFA0FC" },
  { name: "Purple", value: "#D6A5E7" },
  { name: "Gray", value: "#B3BBC9" },
];

const ColorPicker = ({ selectedColor, onSelect }: ColorPickerProps) => {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm font-medium text-gray-700">LABEL COLOR</p>

      <div className="flex flex-wrap gap-3">
        {colors.map((color) => (
          <button key={color.value} type="button" aria-label={color.name} aria-pressed={selectedColor === color.value} onClick={() => onSelect(color.value)} style={{ backgroundColor: color.value }} className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full transition hover:scale-110">
            {selectedColor === color.value && <Check size={18} className="text-gray-700" />}
          </button>
        ))}
      </div>
    </div>
  );
};

export default ColorPicker;
