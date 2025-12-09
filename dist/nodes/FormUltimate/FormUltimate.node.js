"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FormUltimate = void 0;
const fs = require("fs");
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
                    responseMode: 'onReceived',
                    path: '={{$parameter["path"]}}',
                },
                {
                    name: 'default',
                    httpMethod: 'GET',
                    responseMode: 'onReceived',
                    path: '={{$parameter["path"]}}',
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
                    displayName: 'Form Mode',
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
                    displayName: 'Custom CSS',
                    name: 'customCss',
                    type: 'string',
                    typeOptions: {
                        editor: 'code',
                        editorLanguage: 'css',
                        rows: 5
                    },
                    default: '',
                    description: 'Add custom CSS to style the standard form',
                    displayOptions: { show: { formMode: ['standard'] } },
                },
                {
                    displayName: 'Form Fields',
                    name: 'formFields',
                    type: 'fixedCollection',
                    typeOptions: {
                        multipleValues: true,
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
                            responseType: ['redirect'],
                        },
                    },
                },
            ],
        };
    }
    async webhook() {
        var _a, _b;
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
                 <html>
                 <head>
                 <title>${title}</title>
                 <meta charset="utf-8">
                 <meta name="viewport" content="width=device-width, initial-scale=1">
                 <style>
                     body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Oxygen-Sans, Ubuntu, Cantarell, "Helvetica Neue", sans-serif; padding: 40px; background-color: #f4f4f9; color: #333; }
                     form { max-width: 600px; margin: 0 auto; background: white; padding: 30px; border-radius: 8px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
                     h1 { margin-top: 0; color: #ea4b71; }
                     .description { margin-bottom: 20px; color: #666; }
                     .form-group { margin-bottom: 20px; }
                     label { display: block; margin-bottom: 8px; font-weight: 600; font-size: 0.95em; color: #555; }
                     input, textarea { width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 4px; box-sizing: border-box; font-size: 16px; transition: border-color 0.3s; }
                     input:focus, textarea:focus { border-color: #ea4b71; outline: none; }
                     button { width: 100%; padding: 12px; background: #ea4b71; color: white; border: none; border-radius: 4px; font-size: 16px; font-weight: bold; cursor: pointer; transition: background 0.3s; }
                     button:hover { background: #d63d64; }
                     ${customCss}
                 </style>
                 </head>
                 <body>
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
                html += `<button type="submit">Submit</button>`;
                html += `</form></body></html>`;
            }
            const res = this.getResponseObject();
            res.setHeader('Content-Type', 'text/html');
            res.status(200).send(html);
            return {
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
            const responseType = this.getNodeParameter('responseType');
            const res = this.getResponseObject();
            if (responseType === 'redirect') {
                const url = this.getNodeParameter('redirectUrl');
                res.redirect(302, url);
            }
            else {
                const msg = this.getNodeParameter('responseMessage');
                const title = this.getNodeParameter('formTitle');
                const responseBody = `<!DOCTYPE html>
                 <html>
                 <head>
                    <title>${title} - Submitted</title>
                    <meta charset="utf-8">
                    <meta name="viewport" content="width=device-width, initial-scale=1">
                    <style>
                        body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Oxygen-Sans, Ubuntu, Cantarell, "Helvetica Neue", sans-serif; padding: 40px; background-color: #f4f4f9; color: #333; display: flex; justify-content: center; align-items: center; height: 100vh; margin: 0; }
                        .container { max-width: 600px; background: white; padding: 40px; border-radius: 8px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); text-align: center; }
                        h3 { color: #ea4b71; margin-top: 0; }
                    </style>
                 </head>
                 <body>
                    <div class="container">
                        ${msg}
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