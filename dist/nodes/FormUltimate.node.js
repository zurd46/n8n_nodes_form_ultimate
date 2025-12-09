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
                    displayName: 'Path',
                    name: 'path',
                    type: 'string',
                    default: 'form',
                    placeholder: 'form',
                    description: 'The path to listen to',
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
                                        hide: { type: ['file', 'date', 'color'] }
                                    }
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
            ],
        };
    }
    async webhook() {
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
                html = `< !DOCTYPE html >
    <html>
    <head>
    <title>${title} </title>
        < meta charset = "utf-8" >
            <meta name="viewport" content = "width=device-width, initial-scale=1" >
                <style>
                body { font - family: -apple - system, BlinkMacSystemFont, "Segoe UI", Roboto, Oxygen - Sans, Ubuntu, Cantarell, "Helvetica Neue", sans - serif; padding: 40px; background - color: #f4f4f9; color: #333; }
                        form { max - width: 600px; margin: 0 auto; background: white; padding: 30px; border - radius: 8px; box - shadow: 0 4px 6px rgba(0, 0, 0, 0.1); }
                        h1 { margin - top: 0; color: #ea4b71; }
                        .description { margin - bottom: 20px; color: #666; }
                        .form - group { margin - bottom: 20px; }
                        label { display: block; margin - bottom: 8px; font - weight: 600; font - size: 0.95em; color: #555; }
input, textarea { width: 100 %; padding: 10px; border: 1px solid #ddd; border - radius: 4px; box - sizing: border - box; font - size: 16px; transition: border - color 0.3s; }
input: focus, textarea:focus { border - color: #ea4b71; outline: none; }
                        button { width: 100 %; padding: 12px; background: #ea4b71; color: white; border: none; border - radius: 4px; font - size: 16px; font - weight: bold; cursor: pointer; transition: background 0.3s; }
button:hover { background: #d63d64; }
                        ${customCss}
</style>
    </head>
    < body >
    <form method="POST" enctype = "multipart/form-data" >
        <h1>${title} </h1>
                        ${desc ? `<p class="description">${desc}</p>` : ''}
`;
                for (const field of fields) {
                    html += `< div class="form-group" > `;
                    html += `< label for= "${field.name}" > ${field.label} </label>`;
                    const placeholder = field.placeholder ? `placeholder="${field.placeholder}"` : '';
                    if (field.type === 'textarea') {
                        html += `<textarea id="${field.name}" name="${field.name}" ${field.required ? 'required' : ''} ${placeholder}></textarea>`;
                    }
                    else if (field.type === 'file') {
                        const multiple = field.multiple ? 'multiple' : '';
                        html += `<input type="file" id="${field.name}" name="${field.name}" ${field.required ? 'required' : ''} ${multiple}>`;
                    }
                    else {
                        html += `<input type="${field.type}" id="${field.name}" name="${field.name}" ${field.required ? 'required' : ''} ${placeholder}>`;
                    }
                    html += `</div>`;
                }
                html += `<button type="submit">Submit</button>`;
                html += `</form></body></html>`;
            }
            return {
                webhookResponse: {
                    body: html,
                    headers: {
                        'Content-Type': 'text/html',
                    },
                    statusCode: 200,
                },
            };
        }
        if (req.method === 'POST') {
            const binaryData = {};
            const bodyData = req.body;
            if (req.files) {
                const files = req.files;
                Object.keys(files).forEach(key => {
                    const fileOrList = files[key];
                    const fileList = Array.isArray(fileOrList) ? fileOrList : [fileOrList];
                    fileList.forEach((file, index) => {
                        let binaryKey = key;
                        if (fileList.length > 1) {
                            binaryKey = `${key}_${index}`;
                        }
                        let data = '';
                        if (file.buffer) {
                            data = file.buffer.toString('base64');
                        }
                        else if (file.path) {
                            try {
                                const buffer = fs.readFileSync(file.path);
                                data = buffer.toString('base64');
                            }
                            catch (error) {
                                console.error(`Could not read file ${file.path}`, error);
                            }
                        }
                        binaryData[binaryKey] = {
                            data,
                            mimeType: file.mimetype,
                            fileName: file.originalname,
                        };
                    });
                });
            }
            return {
                workflowData: [
                    [
                        {
                            json: bodyData,
                            binary: Object.keys(binaryData).length ? binaryData : undefined,
                        },
                    ]
                ],
            };
        }
        return {
            noWebhookResponse: true,
        };
    }
}
exports.FormUltimate = FormUltimate;
//# sourceMappingURL=FormUltimate.node.js.map