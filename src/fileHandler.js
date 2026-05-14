const pdf = require('pdf-parse');
const mammoth = require('mammoth');

async function extract(media) {
    try {
        const buffer = Buffer.from(media.data, 'base64');
        const mimetype = media.mimetype || '';

        // PDF
        if (mimetype === 'application/pdf' || media.filename?.endsWith('.pdf')) {
            const data = await pdf(buffer);
            return { text: data.text, type: 'PDF' };
        }

        // Word
        if (mimetype.includes('word') || mimetype.includes('document') ||
            media.filename?.match(/\.(doc|docx)$/i)) {
            const result = await mammoth.extractRawText({ buffer });
            return { text: result.value, type: 'Word' };
        }

        // Text files
        if (mimetype.startsWith('text/') || media.filename?.match(/\.(txt|md|csv)$/i)) {
            return { text: buffer.toString('utf-8'), type: 'نص' };
        }

        // Images
        if (mimetype.startsWith('image/')) {
            return { text: null, type: 'صورة' };
        }

        return null;
    } catch (error) {
        console.error('File extraction error:', error.message);
        return null;
    }
}

module.exports = { extract };
