import { data } from '../helper/fillable-text';
import { PDFParse } from 'pdf-parse';
import { expect, test } from 'vitest';

test('includes visible AcroForm text values on their respective pages when requested', async () => {
	const parser = new PDFParse({ data: await data.getBuffer() });
	try {
		const plain = await parser.getText();
		expect(plain.getPageText(1)).toContain('Prepared for:');
		expect(plain.text).not.toMatch(/Example LLC|Lot 2, Block 5/);

		const result = await parser.getText({ includeFormFields: true });
		expect(result.total).toBe(data.total);
		expect(result.getPageText(1)).toBe(`${plain.getPageText(1).trimEnd()}\n\nBuilding Owners Name: Example LLC`);
		// The page crop cuts through Survey Prep and hides two other fields.
		expect(result.getPageText(2)).toBe('Survey Prep: LEGAL DESCRIPTION:\nLot 2, Block 5');
		expect(result.text).not.toMatch(/Cropped-out value|Edge-only value/);
		expect(result.text).toContain('Building Owners Name: Example LLC');
		expect(result.text).toContain('Survey Prep: LEGAL DESCRIPTION:\nLot 2, Block 5');
		expect(result.text).not.toMatch(/Default text|Hidden value|Print-only value|Password value/);

		const partial = await parser.getText({ includeFormFields: true, partial: [2] });
		expect(partial.pages).toEqual([{ num: 2, text: result.getPageText(2) }]);
		expect(partial.text).not.toContain('Example LLC');
	} finally {
		await parser.destroy();
	}
});
