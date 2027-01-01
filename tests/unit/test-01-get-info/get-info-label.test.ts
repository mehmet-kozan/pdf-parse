import { data } from '../helper/label-test';
import { PDFParse } from 'pdf-parse';
import { describe, expect, test } from 'vitest';

describe('get-info page label number test', () => {
	test(data.fileName, async () => {
		const buffer = await data.getBuffer();
		const parser = new PDFParse({ data: buffer });
		const result = await parser.getInfo({ parsePageInfo: true });
		expect(result.total).toEqual(data.total);
		expect(result.pages).toMatchObject(data.pageInfoData);
	});

	test('uses the original page numbers for a partial selection', async () => {
		const parser = new PDFParse({ data: await data.getBuffer() });
		try {
			const result = await parser.getInfo({ parsePageInfo: true, partial: [2, 5] });
			expect(result.pages).toMatchObject([
				{ pageNumber: 2, pageLabel: '362' },
				{ pageNumber: 5, pageLabel: '365' },
			]);
		} finally {
			await parser.destroy();
		}
	});
});
