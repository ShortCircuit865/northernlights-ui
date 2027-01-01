// FieldRow: fields side by side while each has room for its box, else under each other.
// Each field is a three-row subgrid of the row, so a label taking two lines still stands its box in line.
import type { ReactNode } from 'react';
import './Field.css';

export function FieldRow({ children }: { children: ReactNode }) {
	return <div className="field-row">{children}</div>;
}
