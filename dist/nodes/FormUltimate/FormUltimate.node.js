"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FormUltimate = void 0;
const fs = require("fs");
const https = require("https");
function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;',
    };
    return String(text).replace(/[&<>"']/g, m => map[m]);
}
async function validateWithOpenAI(apiKey, model, rules, formData, fieldsToValidate) {
    let dataToValidate = formData;
    if (fieldsToValidate.length > 0) {
        dataToValidate = {};
        for (const field of fieldsToValidate) {
            if (formData[field] !== undefined) {
                dataToValidate[field] = formData[field];
            }
        }
    }
    const systemPrompt = `Du bist ein Formular-Validierungs-Assistent für Support-Anfragen.

REGELN:
${rules}

ANTWORT-FORMAT (NUR JSON, nichts anderes):
- Alles OK: {"valid": true, "errors": []}
- Fehler gefunden: {"valid": false, "errors": ["Fehlerbeschreibung"]}

WICHTIG - SEI NICHT ZU STRENG:
- Wenn eine E-Mail-Adresse im Text steht (z.B. name@domain.ch), gilt das als "E-Mail angegeben"
- Wenn ein Vor- und Nachname zusammen genannt wird, gilt das als "vollständiger Name"
- Wenn das Problem klar beschrieben ist mit konkreten Details, ist es VALIDE
- Nur ablehnen wenn WIRKLICH wichtige Infos fehlen

NUR ABLEHNEN BEI:
- Komplett vagen Beschreibungen ohne jegliche Details ("geht nicht", "funktioniert nicht")
- Fehlende Namen bei Personen-bezogenen Anfragen
- Keine Angabe welches System/Tool betroffen ist`;
    const userMessage = `FORMULARDATEN:\n${JSON.stringify(dataToValidate, null, 2)}`;
    const requestBody = JSON.stringify({
        model,
        messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userMessage }
        ],
        temperature: 0.1,
        max_tokens: 500,
    });
    return new Promise((resolve) => {
        const options = {
            hostname: 'api.openai.com',
            port: 443,
            path: '/v1/chat/completions',
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`,
                'Content-Length': Buffer.byteLength(requestBody),
            },
            timeout: 30000,
        };
        const req = https.request(options, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => {
                var _a, _b, _c;
                try {
                    const response = JSON.parse(data);
                    if (response.error) {
                        console.error('OpenAI API Error:', response.error);
                        resolve({ valid: true, errors: [] });
                        return;
                    }
                    const content = ((_c = (_b = (_a = response.choices) === null || _a === void 0 ? void 0 : _a[0]) === null || _b === void 0 ? void 0 : _b.message) === null || _c === void 0 ? void 0 : _c.content) || '';
                    let jsonStr = content.trim();
                    if (jsonStr.startsWith('```')) {
                        jsonStr = jsonStr.replace(/```json?\n?/g, '').replace(/```/g, '').trim();
                    }
                    const result = JSON.parse(jsonStr);
                    resolve({
                        valid: Boolean(result.valid),
                        errors: Array.isArray(result.errors) ? result.errors : [],
                    });
                }
                catch (e) {
                    console.error('Failed to parse OpenAI response:', e);
                    resolve({ valid: true, errors: [] });
                }
            });
        });
        req.on('error', (e) => {
            console.error('OpenAI request error:', e);
            resolve({ valid: true, errors: [] });
        });
        req.on('timeout', () => {
            req.destroy();
            console.error('OpenAI request timeout');
            resolve({ valid: true, errors: [] });
        });
        req.write(requestBody);
        req.end();
    });
}
class FormUltimate {
    constructor() {
        this.description = {
            displayName: 'Form Ultimate',
            name: 'formUltimate',
            icon: 'fa:file-alt',
            group: ['trigger'],
            version: 1,
            description: 'Enhanced Form Trigger with multi-file support and custom HTML',
            defaults: {
                name: 'Form Ultimate',
            },
            inputs: [],
            outputs: ['main'],
            webhooks: [
                {
                    name: 'default',
                    httpMethod: 'POST',
                    responseMode: '={{$parameter["responseMode"]}}',
                    path: '={{$parameter["path"]}}',
                    isFullPath: true,
                },
                {
                    name: 'default',
                    httpMethod: 'GET',
                    responseMode: 'onReceived',
                    path: '={{$parameter["path"]}}',
                    isFullPath: true,
                },
            ],
            properties: [
                {
                    displayName: 'Form URL Slug',
                    name: 'path',
                    type: 'string',
                    default: 'form',
                    placeholder: 'contact-form',
                    description: 'The ending of the URL where your form will be visible (e.g., set to "contact" -> accessible at .../webhook/contact). Open this URL in your browser to see the Form.',
                    required: true,
                },
                {
                    displayName: 'Custom CSS',
                    name: 'customCss',
                    type: 'string',
                    typeOptions: {
                        rows: 5,
                    },
                    default: '',
                    description: 'Add custom CSS to style the form',
                    displayOptions: {
                        show: {
                            formMode: ['standard'],
                        },
                    },
                },
                {
                    displayName: 'Response Type',
                    name: 'formMode',
                    type: 'options',
                    options: [
                        {
                            name: 'Standard (Builder)',
                            value: 'standard',
                        },
                        {
                            name: 'Custom HTML',
                            value: 'custom',
                        },
                    ],
                    default: 'standard',
                    description: 'Choose how to build the form',
                },
                {
                    displayName: 'Form Title',
                    name: 'formTitle',
                    type: 'string',
                    default: 'n8n Form',
                    displayOptions: { show: { formMode: ['standard'] } },
                },
                {
                    displayName: 'Form Description',
                    name: 'formDescription',
                    type: 'string',
                    default: '',
                    displayOptions: { show: { formMode: ['standard'] } },
                },
                {
                    displayName: 'Form Fields',
                    name: 'formFields',
                    type: 'fixedCollection',
                    typeOptions: {
                        multipleValues: true,
                        sortable: true,
                    },
                    displayOptions: {
                        show: {
                            formMode: ['standard'],
                        },
                    },
                    default: {},
                    options: [
                        {
                            name: 'fields',
                            displayName: 'Field',
                            values: [
                                {
                                    displayName: 'Label',
                                    name: 'label',
                                    type: 'string',
                                    default: '',
                                },
                                {
                                    displayName: 'Name',
                                    name: 'name',
                                    type: 'string',
                                    default: '',
                                    description: 'The name attribute of the input',
                                },
                                {
                                    displayName: 'Type',
                                    name: 'type',
                                    type: 'options',
                                    options: [
                                        { name: 'Select (Dropdown)', value: 'select' },
                                        { name: 'Radio Buttons', value: 'radio' },
                                        { name: 'Text', value: 'text' },
                                        { name: 'Password', value: 'password' },
                                        { name: 'Email', value: 'email' },
                                        { name: 'Number', value: 'number' },
                                        { name: 'File', value: 'file' },
                                        { name: 'Textarea', value: 'textarea' },
                                        { name: 'Date', value: 'date' },
                                        { name: 'Color', value: 'color' },
                                    ],
                                    default: 'text',
                                },
                                {
                                    displayName: 'Placeholder',
                                    name: 'placeholder',
                                    type: 'string',
                                    default: '',
                                    displayOptions: {
                                        hide: { type: ['file', 'date', 'color', 'select', 'radio'] }
                                    }
                                },
                                {
                                    displayName: 'Options',
                                    name: 'options',
                                    placeholder: 'Add Option',
                                    type: 'fixedCollection',
                                    typeOptions: {
                                        multipleValues: true,
                                    },
                                    displayOptions: {
                                        show: {
                                            type: ['select', 'radio'],
                                        },
                                    },
                                    default: {},
                                    options: [
                                        {
                                            name: 'option',
                                            displayName: 'Option',
                                            values: [
                                                {
                                                    displayName: 'Label',
                                                    name: 'label',
                                                    type: 'string',
                                                    default: '',
                                                },
                                                {
                                                    displayName: 'Value',
                                                    name: 'value',
                                                    type: 'string',
                                                    default: '',
                                                },
                                            ],
                                        },
                                    ],
                                },
                                {
                                    displayName: 'Required',
                                    name: 'required',
                                    type: 'boolean',
                                    default: false,
                                },
                                {
                                    displayName: 'Allow Multiple Files',
                                    name: 'multiple',
                                    type: 'boolean',
                                    default: false,
                                    displayOptions: {
                                        show: {
                                            type: ['file'],
                                        },
                                    },
                                },
                            ],
                        },
                    ],
                },
                {
                    displayName: 'HTML Code',
                    name: 'htmlCode',
                    type: 'string',
                    typeOptions: {
                        editor: 'code',
                        editorLanguage: 'html',
                        rows: 10,
                    },
                    default: '',
                    description: 'Custom HTML for the form. Ensure form method="POST" and enctype="multipart/form-data".',
                    displayOptions: {
                        show: {
                            formMode: ['custom'],
                        },
                    },
                },
                {
                    displayName: 'Submit Button Text',
                    name: 'submitButtonText',
                    type: 'string',
                    default: 'Submit',
                    description: 'Text to display on the submit button',
                    displayOptions: {
                        show: {
                            formMode: ['standard'],
                        },
                    },
                },
                {
                    displayName: 'Response Mode',
                    name: 'responseMode',
                    type: 'options',
                    options: [
                        {
                            name: 'Respond Immediately',
                            value: 'onReceived',
                            description: 'Send response right after form submission',
                        },
                        {
                            name: 'Respond Later (Use with Form Ultimate Response)',
                            value: 'lastNode',
                            description: 'Let a later node in the workflow send the response (for AI validation)',
                        },
                    ],
                    default: 'onReceived',
                    description: 'When to send the HTTP response to the user',
                },
                {
                    displayName: 'After Submission',
                    name: 'responseType',
                    type: 'options',
                    options: [
                        {
                            name: 'Show Message',
                            value: 'message',
                        },
                        {
                            name: 'Redirect',
                            value: 'redirect',
                        },
                    ],
                    default: 'message',
                    description: 'What to do after the user submits the form',
                    displayOptions: {
                        show: {
                            responseMode: ['onReceived'],
                        },
                    },
                },
                {
                    displayName: 'Success Message',
                    name: 'responseMessage',
                    type: 'string',
                    typeOptions: {
                        editor: 'code',
                        editorLanguage: 'html',
                    },
                    default: '<h3>Form Submitted Successfully!</h3><p>Thank you.</p>',
                    displayOptions: {
                        show: {
                            responseMode: ['onReceived'],
                            responseType: ['message'],
                        },
                    },
                },
                {
                    displayName: 'Redirect URL',
                    name: 'redirectUrl',
                    type: 'string',
                    default: '',
                    placeholder: 'https://google.com',
                    displayOptions: {
                        show: {
                            responseMode: ['onReceived'],
                            responseType: ['redirect'],
                        },
                    },
                },
                {
                    displayName: '══════ AI Validation ══════',
                    name: 'aiValidationHeader',
                    type: 'notice',
                    default: '',
                },
                {
                    displayName: 'Enable AI Validation',
                    name: 'enableAiValidation',
                    type: 'boolean',
                    default: false,
                    description: 'Validate form input with OpenAI before accepting submission',
                },
                {
                    displayName: 'OpenAI API Key',
                    name: 'openAiApiKey',
                    type: 'string',
                    typeOptions: {
                        password: true,
                    },
                    default: '',
                    displayOptions: {
                        show: {
                            enableAiValidation: [true],
                        },
                    },
                    description: 'Your OpenAI API key',
                },
                {
                    displayName: 'OpenAI Model',
                    name: 'openAiModel',
                    type: 'options',
                    options: [
                        { name: 'GPT-4o Mini (Fast & Cheap)', value: 'gpt-4o-mini' },
                        { name: 'GPT-4o (Best Quality)', value: 'gpt-4o' },
                        { name: 'GPT-3.5 Turbo', value: 'gpt-3.5-turbo' },
                    ],
                    default: 'gpt-4o-mini',
                    displayOptions: {
                        show: {
                            enableAiValidation: [true],
                        },
                    },
                },
                {
                    displayName: 'Validation Rules',
                    name: 'validationRules',
                    type: 'string',
                    typeOptions: {
                        rows: 8,
                    },
                    default: `SUPPORT-FORMULAR VALIDIERUNG:

1. ALLGEMEIN:
   - Vage Beschreibungen wie "funktioniert nicht", "geht nicht", "Problem mit..." ohne Details sind NICHT erlaubt
   - Es muss konkret beschrieben sein WAS nicht funktioniert und WO das Problem auftritt

2. BEI TECHNISCHEN PROBLEMEN:
   - System/Tool/Gerät muss genannt werden
   - Fehlermeldung (falls vorhanden) muss angegeben werden
   - Betroffene URL oder Anwendung muss genannt werden

3. BEI NEUER E-MAIL ANFRAGE:
   - Vollständiger Vorname UND Nachname der Person muss in der Beschreibung stehen
   - Gewünschte E-Mail-Adresse oder Format muss angegeben werden

4. BEI BERECHTIGUNGEN/ZUGÄNGEN:
   - Name der Person für die der Zugang ist
   - Welches System/Tool/Ordner betroffen ist
   - Welche Berechtigung genau benötigt wird`,
                    displayOptions: {
                        show: {
                            enableAiValidation: [true],
                        },
                    },
                    description: 'Validation rules in natural language - the AI will check each submission against these rules',
                },
                {
                    displayName: 'Fields to Validate',
                    name: 'fieldsToValidate',
                    type: 'string',
                    default: 'problem',
                    placeholder: 'problem, beschreibung (empty = all fields)',
                    displayOptions: {
                        show: {
                            enableAiValidation: [true],
                        },
                    },
                    description: 'Comma-separated list of field names to validate (leave empty to validate all)',
                },
                {
                    displayName: 'Error Header Text',
                    name: 'validationErrorHeader',
                    type: 'string',
                    default: 'Bitte korrigiere folgende Fehler:',
                    displayOptions: {
                        show: {
                            enableAiValidation: [true],
                        },
                    },
                },
            ],
        };
    }
    async webhook() {
        var _a, _b, _c, _d;
        const req = this.getRequestObject();
        const formMode = this.getNodeParameter('formMode');
        if (req.method === 'GET') {
            let html = '';
            if (formMode === 'custom') {
                html = this.getNodeParameter('htmlCode');
            }
            else {
                const formFields = this.getNodeParameter('formFields');
                const fields = formFields.fields || [];
                const title = this.getNodeParameter('formTitle');
                const desc = this.getNodeParameter('formDescription');
                const customCss = this.getNodeParameter('customCss');
                html = `<!DOCTYPE html>
                <html lang="en">
                <head>
                    <meta charset="UTF-8">
                    <meta name="viewport" content="width=device-width, initial-scale=1.0">
                    <title>${title}</title>
                    <style>
                        :root {
                            --primary-color: #2563eb;
                            --primary-hover: #1d4ed8;
                            --bg-color: #f3f4f6;
                            --card-bg: #ffffff;
                            --text-main: #1f2937;
                            --text-muted: #6b7280;
                            --border-color: #d1d5db;
                            --input-ring: rgba(37, 99, 235, 0.2);
                        }
                        body {
                            font-family: -apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
                            background-color: var(--bg-color);
                            color: var(--text-main);
                            display: flex;
                            justify-content: center;
                            align-items: center;
                            min-height: 100vh;
                            margin: 0;
                            padding: 20px;
                        }
                        .container {
                            background: var(--card-bg);
                            padding: 2.5rem;
                            border-radius: 16px;
                            box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.05), 0 8px 10px -6px rgba(0, 0, 0, 0.01);
                            width: 100%;
                            max-width: 500px;
                        }
                        h1 {
                            font-size: 1.875rem;
                            font-weight: 700;
                            margin-bottom: 0.5rem;
                            color: #111827;
                            text-align: center;
                        }
                        p.description {
                            color: var(--text-muted);
                            text-align: center;
                            margin-bottom: 2rem;
                            line-height: 1.5;
                        }
                        .form-group {
                            margin-bottom: 1.25rem;
                        }
                        label {
                            display: block;
                            font-size: 0.875rem;
                            font-weight: 500;
                            margin-bottom: 0.5rem;
                            color: #374151;
                        }
                        input[type="text"], input[type="password"], input[type="email"], input[type="number"], 
                        input[type="date"], input[type="file"], select, textarea {
                            width: 100%;
                            padding: 0.75rem 1rem;
                            border: 1px solid var(--border-color);
                            border-radius: 8px;
                            font-size: 0.95rem;
                            transition: border-color 0.15s ease, box-shadow 0.15s ease;
                            background-color: #fff;
                            box-sizing: border-box;
                        }
                        input:focus, select:focus, textarea:focus {
                            outline: none;
                            border-color: var(--primary-color);
                            box-shadow: 0 0 0 3px var(--input-ring);
                        }
                        textarea {
                            min-height: 100px;
                            resize: vertical;
                        }
                        button[type="submit"] {
                            width: 100%;
                            padding: 0.875rem;
                            background-color: var(--primary-color);
                            color: white;
                            border: none;
                            border-radius: 8px;
                            font-size: 1rem;
                            font-weight: 600;
                            cursor: pointer;
                            transition: background-color 0.2s;
                            margin-top: 1rem;
                        }
                        button[type="submit"]:hover {
                            background-color: var(--primary-hover);
                        }
                        .radio-group {
                            display: flex;
                            flex-direction: column;
                            gap: 0.75rem;
                            padding: 0.5rem;
                            border: 1px solid #e5e7eb;
                            border-radius: 8px;
                        }
                        .radio-option {
                            display: flex;
                            align-items: center;
                            gap: 0.75rem;
                            cursor: pointer;
                        }
                        .radio-option input[type="radio"] {
                            margin: 0;
                            width: 1.1em;
                            height: 1.1em;
                            accent-color: var(--primary-color);
                            cursor: pointer;
                        }
                        .radio-option label {
                            margin: 0;
                            font-weight: 400;
                            cursor: pointer;
                        }
                        ${customCss}
                    </style>
                </head>
                <body>
                    <div class="container">
                        <form method="POST" enctype="multipart/form-data">
                            <h1>${title}</h1>
                            ${desc ? `<p class="description">${desc}</p>` : ''}
                 `;
                for (const field of fields) {
                    html += `<div class="form-group">`;
                    html += `<label for="${field.name}">${field.label}</label>`;
                    const placeholder = field.placeholder ? `placeholder="${field.placeholder}"` : '';
                    if (field.type === 'textarea') {
                        html += `<textarea id="${field.name}" name="${field.name}" ${field.required ? 'required' : ''} ${placeholder}></textarea>`;
                    }
                    else if (field.type === 'file') {
                        const multiple = field.multiple ? 'multiple' : '';
                        html += `<input type="file" id="${field.name}" name="${field.name}" ${field.required ? 'required' : ''} ${multiple}>`;
                    }
                    else if (field.type === 'select') {
                        html += `<select id="${field.name}" name="${field.name}" ${field.required ? 'required' : ''}>`;
                        const options = ((_a = field.options) === null || _a === void 0 ? void 0 : _a.option) || [];
                        html += options.map(opt => {
                            const val = (opt.value || '').replace(/"/g, '&quot;');
                            return `<option value="${val}">${opt.label}</option>`;
                        }).join('');
                        html += `</select>`;
                    }
                    else if (field.type === 'radio') {
                        const options = ((_b = field.options) === null || _b === void 0 ? void 0 : _b.option) || [];
                        html += `<div class="radio-group" style="display: flex; flex-direction: column; gap: 8px;">`;
                        html += options.map((opt, idx) => {
                            const val = (opt.value || '').replace(/"/g, '&quot;');
                            return `
                            <div class="radio-option" style="display: flex; align-items: center; gap: 8px;">
                                <input type="radio" id="${field.name}_${idx}" name="${field.name}" value="${val}" ${field.required && idx === 0 ? 'required' : ''} style="width: auto; margin: 0;">
                                <label for="${field.name}_${idx}" style="display:inline;font-weight:normal;margin:0;">${opt.label}</label>
                            </div>
                            `;
                        }).join('');
                        html += `</div>`;
                    }
                    else {
                        html += `<input type="${field.type}" id="${field.name}" name="${field.name}" ${field.required ? 'required' : ''} ${placeholder}>`;
                    }
                    html += `</div>`;
                }
                const submitText = this.getNodeParameter('submitButtonText', 'Submit');
                html += `<button type="submit">${submitText}</button>`;
                html += `</form></div></body></html>`;
            }
            const res = this.getResponseObject();
            res.setHeader('Content-Type', 'text/html');
            res.status(200).send(html);
            return {
                workflowData: undefined,
                noWebhookResponse: true,
            };
        }
        if (req.method === 'POST') {
            const binaryData = {};
            let formData = JSON.parse(JSON.stringify(req.body || {}));
            const filesData = {};
            const processFile = (key, file, index = 0, total = 1) => {
                let binaryKey = key;
                if (total > 1) {
                    binaryKey = `${key}_${index}`;
                }
                const filePath = file.path || file.filepath;
                const originalName = file.originalname || file.originalFilename || file.name;
                const mimeType = file.mimetype || file.mimeType || 'application/octet-stream';
                let data = '';
                let mtime = new Date().toISOString();
                if (file.buffer) {
                    data = file.buffer.toString('base64');
                }
                else if (filePath) {
                    try {
                        const buffer = fs.readFileSync(filePath);
                        data = buffer.toString('base64');
                        const stats = fs.statSync(filePath);
                        mtime = stats.mtime.toISOString();
                    }
                    catch (error) {
                        console.error(`Could not read file ${filePath}`, error);
                    }
                }
                if (data) {
                    binaryData[binaryKey] = {
                        data,
                        mimeType,
                        fileName: originalName,
                    };
                }
                return {
                    size: file.size,
                    filepath: filePath,
                    newFilename: file.filename || file.newFilename,
                    mimetype: mimeType,
                    mtime: mtime,
                    originalFilename: originalName,
                    binaryKey: binaryKey
                };
            };
            if (req.files) {
                const files = req.files;
                Object.keys(files).forEach(key => {
                    const fileOrList = files[key];
                    const fileList = Array.isArray(fileOrList) ? fileOrList : [fileOrList];
                    const fileInfos = fileList.map((file, index) => processFile(key, file, index, fileList.length));
                    if (fileList.length === 1) {
                        filesData[key] = fileInfos[0];
                    }
                    else {
                        filesData[key] = fileInfos;
                    }
                });
            }
            if (formData.files && typeof formData.files === 'object' && !Array.isArray(formData.files)) {
                const bodyFiles = formData.files;
                Object.keys(bodyFiles).forEach(key => {
                    const fileOrList = bodyFiles[key];
                    const fileList = Array.isArray(fileOrList) ? fileOrList : [fileOrList];
                    const fileInfos = fileList.map((file, index) => processFile(key, file, index, fileList.length));
                    if (fileList.length === 1) {
                        filesData[key] = fileInfos[0];
                    }
                    else {
                        filesData[key] = fileInfos;
                    }
                });
                delete formData.files;
            }
            if (formData.data && typeof formData.data === 'object' && !Array.isArray(formData.data)) {
                formData = formData.data;
            }
            Object.keys(formData).forEach(key => {
                const val = formData[key];
                if (val && typeof val === 'object' && (val.filepath || val.path) && (val.originalFilename || val.originalname)) {
                    const info = processFile(key, val);
                    filesData[key] = info;
                    delete formData[key];
                }
            });
            const responseMode = this.getNodeParameter('responseMode');
            const formFields = this.getNodeParameter('formFields');
            const fields = formFields.fields || [];
            const title = this.getNodeParameter('formTitle', 'Form');
            const desc = this.getNodeParameter('formDescription', '');
            const customCss = this.getNodeParameter('customCss', '');
            const submitText = this.getNodeParameter('submitButtonText', 'Submit');
            const formConfig = {
                formMode,
                title,
                description: desc,
                fields,
                customCss,
                submitButtonText: submitText,
            };
            const enableAiValidation = this.getNodeParameter('enableAiValidation', false);
            console.log('🔍 AI Validation enabled:', enableAiValidation);
            if (enableAiValidation) {
                const apiKey = this.getNodeParameter('openAiApiKey', '');
                const model = this.getNodeParameter('openAiModel', 'gpt-4o-mini');
                const rules = this.getNodeParameter('validationRules', '');
                const fieldsToValidateStr = this.getNodeParameter('fieldsToValidate', '');
                const errorHeader = this.getNodeParameter('validationErrorHeader', 'Bitte korrigiere folgende Fehler:');
                console.log('🔑 API Key present:', !!apiKey);
                console.log('📋 Rules present:', !!rules);
                console.log('📝 Form data:', JSON.stringify(formData));
                const fieldsToValidate = fieldsToValidateStr
                    .split(',')
                    .map(f => f.trim())
                    .filter(f => f.length > 0);
                if (apiKey && rules) {
                    console.log('🚀 Calling OpenAI for validation...');
                    const validationResult = await validateWithOpenAI(apiKey, model, rules, formData, fieldsToValidate);
                    console.log('✅ Validation result:', JSON.stringify(validationResult));
                    if (!validationResult.valid && validationResult.errors.length > 0) {
                        const res = this.getResponseObject();
                        const errorBoxHtml = `
                            <div class="validation-errors">
                                <div class="error-header">
                                    <div class="error-icon">
                                        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path>
                                        </svg>
                                    </div>
                                    <span class="ai-badge">AI Qualitätscheck</span>
                                </div>
                                <h3>${escapeHtml(errorHeader)}</h3>
                                <ul>
                                    ${validationResult.errors.map(e => `<li>${escapeHtml(e)}</li>`).join('')}
                                </ul>
                            </div>
                        `;
                        let fieldsHtml = '';
                        for (const field of fields) {
                            const fieldName = field.name;
                            const fieldLabel = field.label;
                            const fieldType = field.type;
                            const fieldRequired = field.required;
                            const fieldPlaceholder = field.placeholder || '';
                            const currentValue = formData[fieldName] || '';
                            fieldsHtml += `<div class="form-group">`;
                            fieldsHtml += `<label for="${fieldName}">${fieldLabel}</label>`;
                            if (fieldType === 'textarea') {
                                fieldsHtml += `<textarea id="${fieldName}" name="${fieldName}" ${fieldRequired ? 'required' : ''} placeholder="${fieldPlaceholder}">${escapeHtml(currentValue)}</textarea>`;
                            }
                            else if (fieldType === 'select') {
                                const options = ((_c = field.options) === null || _c === void 0 ? void 0 : _c.option) || [];
                                fieldsHtml += `<select id="${fieldName}" name="${fieldName}" ${fieldRequired ? 'required' : ''}>`;
                                for (const opt of options) {
                                    const optValue = (opt.value || '').replace(/"/g, '&quot;');
                                    const selected = optValue === currentValue ? 'selected' : '';
                                    fieldsHtml += `<option value="${optValue}" ${selected}>${opt.label}</option>`;
                                }
                                fieldsHtml += `</select>`;
                            }
                            else if (fieldType === 'radio') {
                                const options = ((_d = field.options) === null || _d === void 0 ? void 0 : _d.option) || [];
                                fieldsHtml += `<div class="radio-group">`;
                                options.forEach((opt, idx) => {
                                    const optValue = (opt.value || '').replace(/"/g, '&quot;');
                                    const checked = optValue === currentValue ? 'checked' : '';
                                    fieldsHtml += `
                                        <div class="radio-option">
                                            <input type="radio" id="${fieldName}_${idx}" name="${fieldName}" value="${optValue}" ${checked} ${fieldRequired && idx === 0 ? 'required' : ''}>
                                            <label for="${fieldName}_${idx}">${opt.label}</label>
                                        </div>
                                    `;
                                });
                                fieldsHtml += `</div>`;
                            }
                            else if (fieldType === 'file') {
                                const multiple = field.multiple ? 'multiple' : '';
                                fieldsHtml += `<input type="file" id="${fieldName}" name="${fieldName}" ${fieldRequired ? 'required' : ''} ${multiple}>`;
                            }
                            else {
                                fieldsHtml += `<input type="${fieldType}" id="${fieldName}" name="${fieldName}" value="${escapeHtml(currentValue)}" ${fieldRequired ? 'required' : ''} placeholder="${fieldPlaceholder}">`;
                            }
                            fieldsHtml += `</div>`;
                        }
                        const errorFormHtml = `<!DOCTYPE html>
<html lang="de">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${title}</title>
    <style>
        :root {
            --primary-color: #2563eb;
            --primary-hover: #1d4ed8;
            --bg-color: #f3f4f6;
            --card-bg: #ffffff;
            --text-main: #1f2937;
            --text-muted: #6b7280;
            --border-color: #d1d5db;
            --input-ring: rgba(37, 99, 235, 0.2);
            --error-bg: #fef2f2;
            --error-border: #fecaca;
            --error-text: #dc2626;
        }
        body {
            font-family: -apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
            background-color: var(--bg-color);
            color: var(--text-main);
            display: flex;
            justify-content: center;
            align-items: center;
            min-height: 100vh;
            margin: 0;
            padding: 20px;
        }
        .container {
            background: var(--card-bg);
            padding: 2.5rem;
            border-radius: 16px;
            box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.05), 0 8px 10px -6px rgba(0, 0, 0, 0.01);
            width: 100%;
            max-width: 500px;
        }
        h1 {
            font-size: 1.875rem;
            font-weight: 700;
            margin-bottom: 0.5rem;
            color: #111827;
            text-align: center;
        }
        p.description {
            color: var(--text-muted);
            text-align: center;
            margin-bottom: 2rem;
            line-height: 1.5;
        }
        .validation-errors {
            background-color: var(--error-bg);
            border: 1px solid var(--error-border);
            border-left: 4px solid var(--error-text);
            border-radius: 8px;
            padding: 1rem 1.25rem;
            margin-bottom: 1.5rem;
        }
        .validation-errors .error-header {
            display: flex;
            align-items: center;
            gap: 0.5rem;
            margin-bottom: 0.5rem;
        }
        .validation-errors .error-icon {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            width: 24px;
            height: 24px;
            color: var(--error-text);
        }
        .validation-errors .error-icon svg {
            width: 24px;
            height: 24px;
        }
        .validation-errors .ai-badge {
            background: linear-gradient(135deg, #8b5cf6 0%, #6366f1 100%);
            color: white;
            font-size: 0.7rem;
            font-weight: 600;
            padding: 0.2rem 0.5rem;
            border-radius: 4px;
            text-transform: uppercase;
            letter-spacing: 0.5px;
        }
        .validation-errors h3 {
            color: var(--error-text);
            margin: 0 0 0.75rem 0;
            font-size: 1rem;
            font-weight: 600;
        }
        .validation-errors ul {
            color: #b91c1c;
            margin: 0;
            padding-left: 1.25rem;
        }
        .validation-errors li {
            margin: 0.35rem 0;
            line-height: 1.4;
        }
        .form-group {
            margin-bottom: 1.25rem;
        }
        label {
            display: block;
            font-size: 0.875rem;
            font-weight: 500;
            margin-bottom: 0.5rem;
            color: #374151;
        }
        input[type="text"], input[type="password"], input[type="email"], input[type="number"],
        input[type="date"], input[type="file"], select, textarea {
            width: 100%;
            padding: 0.75rem 1rem;
            border: 1px solid var(--border-color);
            border-radius: 8px;
            font-size: 0.95rem;
            transition: border-color 0.15s ease, box-shadow 0.15s ease;
            background-color: #fff;
            box-sizing: border-box;
        }
        input:focus, select:focus, textarea:focus {
            outline: none;
            border-color: var(--primary-color);
            box-shadow: 0 0 0 3px var(--input-ring);
        }
        textarea {
            min-height: 100px;
            resize: vertical;
        }
        .radio-group {
            display: flex;
            flex-direction: column;
            gap: 0.75rem;
            padding: 0.75rem;
            border: 1px solid #e5e7eb;
            border-radius: 8px;
        }
        .radio-option {
            display: flex;
            align-items: center;
            gap: 0.75rem;
            cursor: pointer;
        }
        .radio-option input[type="radio"] {
            margin: 0;
            width: 1.1em;
            height: 1.1em;
            accent-color: var(--primary-color);
            cursor: pointer;
        }
        .radio-option label {
            margin: 0;
            font-weight: 400;
            cursor: pointer;
            display: inline;
        }
        button[type="submit"] {
            width: 100%;
            padding: 0.875rem;
            background-color: var(--primary-color);
            color: white;
            border: none;
            border-radius: 8px;
            font-size: 1rem;
            font-weight: 600;
            cursor: pointer;
            transition: background-color 0.2s;
            margin-top: 1rem;
        }
        button[type="submit"]:hover {
            background-color: var(--primary-hover);
        }
        ${customCss}
    </style>
</head>
<body>
    <div class="container">
        <form method="POST" enctype="multipart/form-data">
            <h1>${title}</h1>
            ${desc ? `<p class="description">${desc}</p>` : ''}
            ${errorBoxHtml}
            ${fieldsHtml}
            <button type="submit">${submitText}</button>
        </form>
    </div>
</body>
</html>`;
                        res.setHeader('Content-Type', 'text/html');
                        res.status(422).send(errorFormHtml);
                        return {
                            workflowData: undefined,
                            noWebhookResponse: true,
                        };
                    }
                }
            }
            if (responseMode === 'lastNode') {
                return {
                    workflowData: [
                        [
                            {
                                json: {
                                    data: formData,
                                    files: filesData,
                                    formConfig,
                                    submittedAt: new Date().toISOString(),
                                },
                                binary: Object.keys(binaryData).length ? binaryData : undefined,
                            },
                        ]
                    ],
                };
            }
            const responseType = this.getNodeParameter('responseType');
            const res = this.getResponseObject();
            if (responseType === 'redirect') {
                const url = this.getNodeParameter('redirectUrl');
                res.redirect(302, url);
            }
            else {
                const msg = this.getNodeParameter('responseMessage');
                const responseBody = `<!DOCTYPE html>
                 <html lang="en">
                 <head>
                    <title>${title} - Submitted</title>
                    <meta charset="utf-8">
                    <meta name="viewport" content="width=device-width, initial-scale=1">
                    <style>
                        body {
                            font-family: -apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", Roboto, sans-serif;
                            background-color: #f3f4f6;
                            color: #1f2937;
                            display: flex;
                            justify-content: center;
                            align-items: center;
                            min-height: 100vh;
                            margin: 0;
                            padding: 20px;
                        }
                        .container {
                            background: white;
                            padding: 3rem;
                            border-radius: 16px;
                            box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.05), 0 8px 10px -6px rgba(0, 0, 0, 0.01);
                            text-align: center;
                            max-width: 480px;
                            width: 100%;
                        }
                        .icon-container {
                            display: inline-flex;
                            align-items: center;
                            justify-content: center;
                            width: 64px;
                            height: 64px;
                            background-color: #d1fae5;
                            border-radius: 50%;
                            margin-bottom: 1.5rem;
                        }
                        .icon-success {
                            color: #059669;
                            width: 32px;
                            height: 32px;
                        }
                        h2 {
                            color: #111827;
                            margin-top: 0;
                            margin-bottom: 1rem;
                            font-size: 1.5rem;
                        }
                        p {
                            color: #6b7280;
                            line-height: 1.6;
                            margin: 0;
                        }
                    </style>
                 </head>
                 <body>
                    <div class="container">
                        <div class="icon-container">
                            <svg class="icon-success" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
                            </svg>
                        </div>
                        <h2>Submission Successful</h2>
                        <p>${msg}</p>
                    </div>
                 </body>
                 </html>`;
                res.setHeader('Content-Type', 'text/html');
                res.status(200).send(responseBody);
            }
            return {
                workflowData: [
                    [
                        {
                            json: {
                                data: formData,
                                files: filesData,
                                formConfig,
                                submittedAt: new Date().toISOString(),
                            },
                            binary: Object.keys(binaryData).length ? binaryData : undefined,
                        },
                    ]
                ],
                noWebhookResponse: true,
            };
        }
        return {
            noWebhookResponse: true,
        };
    }
}
exports.FormUltimate = FormUltimate;
//# sourceMappingURL=FormUltimate.node.js.map