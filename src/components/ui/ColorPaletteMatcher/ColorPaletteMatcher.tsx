import React from 'react';

type Props = {
  baseColors: string[];
  matchedColors: string[];
};

const ColorPaletteMatcher: React.FC<Props> = ({
  baseColors,
  matchedColors,
}) => {
  return (
    <div className="grid grid-cols-2 gap-4">
      {baseColors.map((color, index) => (
        <div key={index} className="flex items-center space-x-4">
          <div
            className="w-16 h-8 rounded"
            style={{ backgroundColor: color }}
            title={color}
          ></div>
          <div
            className="w-16 h-8 rounded"
            style={{ backgroundColor: matchedColors[index] }}
            title={matchedColors[index]}
          ></div>
        </div>
      ))}
    </div>
  );
};

export default ColorPaletteMatcher;
