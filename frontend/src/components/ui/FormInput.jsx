import React from 'react';

const FormInput = ({ icon: Icon, label, sublabel, inputRef, ...inputProps }) => {
  return (
    <div>
      {label && (
        <label className="block text-sm font-medium text-gray-300 mb-2">
          {label} {sublabel && <span className="text-xs text-gray-400">{sublabel}</span>}
        </label>
      )}
      <div className="relative pointer-events-auto">
        {Icon && (
          <Icon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
        )}
        <input
          ref={inputRef}
          className={`w-full ${Icon ? 'pl-12' : 'pl-4'} pr-4 py-3 bg-white/5 border border-white/20 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 text-white placeholder-gray-400 pointer-events-auto`}
          {...inputProps}
        />
      </div>
    </div>
  );
};

export default FormInput;
