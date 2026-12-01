import { PDFFile } from './_helper';

class TestData extends PDFFile {
	total = 2;
}

export const data = new TestData(import.meta.url);
