import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Columns3 } from 'lucide-react';
import {
  MANDATORY_COLUMN_IDS,
  PROPERTY_TABLE_COLUMNS,
  toggleVisibleColumn,
} from '../../utils/propertyTable';

const DROPDOWN_WIDTH = 256;

export default function PropertyColumnPicker({
  visibleColumns,
  onChange,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [position, setPosition] = useState(null);
  const triggerRef = useRef(null);
  const panelRef = useRef(null);
  const visibleSet = new Set(visibleColumns);

  const updatePosition = useCallback(() => {
    if (!triggerRef.current) {
      return;
    }

    const rect = triggerRef.current.getBoundingClientRect();
    setPosition({
      top: rect.bottom + 8,
      left: rect.right - DROPDOWN_WIDTH,
    });
  }, []);

  useLayoutEffect(() => {
    if (isOpen) {
      updatePosition();
    } else {
      setPosition(null);
    }
  }, [isOpen, updatePosition]);

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    const handlePointerDown = (event) => {
      const target = event.target;
      if (triggerRef.current?.contains(target) || panelRef.current?.contains(target)) {
        return;
      }
      setIsOpen(false);
    };

    const handleScrollOrResize = () => updatePosition();

    document.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('resize', handleScrollOrResize);
    window.addEventListener('scroll', handleScrollOrResize, true);

    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('resize', handleScrollOrResize);
      window.removeEventListener('scroll', handleScrollOrResize, true);
    };
  }, [isOpen, updatePosition]);

  const toggleColumn = (columnId) => {
    onChange(toggleVisibleColumn(visibleColumns, columnId));
  };

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        className="btn-secondary flex items-center gap-2 text-sm cursor-pointer"
      >
        <Columns3 className="w-4 h-4" />
        Columns
      </button>
      {isOpen && position
        ? createPortal(
            <div
              ref={panelRef}
              className="fixed z-50 w-64 bg-white rounded-lg shadow-lg border border-neutral-200 p-3 max-h-80 overflow-y-auto"
              style={{ top: position.top, left: position.left }}
            >
              <p className="text-xs font-medium text-neutral-500 mb-2 px-1">Show / Hide Columns</p>
              <div className="space-y-1">
                {PROPERTY_TABLE_COLUMNS.map((column) => {
                  const isMandatory = MANDATORY_COLUMN_IDS.includes(column.id);
                  const isChecked = visibleSet.has(column.id);

                  return (
                    <label
                      key={column.id}
                      className={`flex items-center gap-2 px-2 py-1.5 rounded-md text-sm ${
                        isMandatory ? 'text-neutral-400' : 'hover:bg-neutral-50 cursor-pointer'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        disabled={isMandatory}
                        onChange={() => toggleColumn(column.id)}
                        className="rounded border-neutral-300 text-primary-600 focus:ring-primary-500"
                      />
                      <span>{column.label}</span>
                      {isMandatory && <span className="text-[10px] uppercase ml-auto">Required</span>}
                    </label>
                  );
                })}
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
