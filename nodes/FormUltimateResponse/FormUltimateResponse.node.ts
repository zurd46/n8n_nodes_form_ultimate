import {
    IExecuteFunctions,
    IDataObject,
    INodeExecutionData,
    INodeType,
    INodeTypeDescription,
} from 'n8n-workflow';

// Helper function to escape HTML
function escapeHtml(text: string): string {
    const map: { [key: string]: string } = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;',
    };
    return text.replace(/[&<>"']/g, m => map[m]);
}

// Generate form HTML with errors and pre-filled values
function generateFormWithErrors(
    formConfig: IDataObject | undefined,
    formData: IDataObject,
    errors: string[],
    errorHeader: string
): string {
    const title = (formConfig?.title as string) || 'Form';
    const description = (formConfig?.description as string) || '';
    const fields = (formConfig?.fields as IDataObject[]) || [];
    const customCss = (formConfig?.customCss as string) || '';
    const submitText = (formConfig?.submitButtonText as string) || 'Erneut absenden';

    // Build error box HTML
    const errorBoxHtml = errors.length > 0 ? `
        <div class="validation-errors">
            <div class="error-icon">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path>
                </svg>
            </div>
            <h3>${errorHeader}</h3>
            <ul>
                ${errors.map(e => `<li>${escapeHtml(e)}</li>`).join('')}
            </ul>
        </div>
    ` : '';

    // Build form fields HTML with pre-filled values
    let fieldsHtml = '';
    for (const field of fields) {
        const fieldName = field.name as string;
        const fieldLabel = field.label as string;
        const fieldType = field.type as string;
        const fieldRequired = field.required as boolean;
        const fieldPlaceholder = field.placeholder as string || '';
        const currentValue = formData[fieldName] as string || '';

        fieldsHtml += `<div class="form-group">`;
        fieldsHtml += `<label for="${fieldName}">${fieldLabel}</label>`;

        if (fieldType === 'textarea') {
            fieldsHtml += `<textarea id="${fieldName}" name="${fieldName}" ${fieldRequired ? 'required' : ''} placeholder="${fieldPlaceholder}">${escapeHtml(currentValue)}</textarea>`;
        } else if (fieldType === 'select') {
            const options = (field.options as IDataObject)?.option as IDataObject[] || [];
            fieldsHtml += `<select id="${fieldName}" name="${fieldName}" ${fieldRequired ? 'required' : ''}>`;
            for (const opt of options) {
                const optValue = (opt.value as string || '').replace(/"/g, '&quot;');
                const selected = optValue === currentValue ? 'selected' : '';
                fieldsHtml += `<option value="${optValue}" ${selected}>${opt.label}</option>`;
            }
            fieldsHtml += `</select>`;
        } else if (fieldType === 'radio') {
            const options = (field.options as IDataObject)?.option as IDataObject[] || [];
            fieldsHtml += `<div class="radio-group">`;
            options.forEach((opt, idx) => {
                const optValue = (opt.value as string || '').replace(/"/g, '&quot;');
                const checked = optValue === currentValue ? 'checked' : '';
                fieldsHtml += `
                    <div class="radio-option">
                        <input type="radio" id="${fieldName}_${idx}" name="${fieldName}" value="${optValue}" ${checked} ${fieldRequired && idx === 0 ? 'required' : ''}>
                        <label for="${fieldName}_${idx}">${opt.label}</label>
                    </div>
                `;
            });
            fieldsHtml += `</div>`;
        } else if (fieldType === 'file') {
            // File inputs cannot be pre-filled for security reasons
            const multiple = field.multiple ? 'multiple' : '';
            fieldsHtml += `<input type="file" id="${fieldName}" name="${fieldName}" ${fieldRequired ? 'required' : ''} ${multiple}>`;
        } else {
            fieldsHtml += `<input type="${fieldType}" id="${fieldName}" name="${fieldName}" value="${escapeHtml(currentValue)}" ${fieldRequired ? 'required' : ''} placeholder="${fieldPlaceholder}">`;
        }

        fieldsHtml += `</div>`;
    }

    return `<!DOCTYPE html>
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
        .validation-errors .error-icon {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            width: 24px;
            height: 24px;
            color: var(--error-text);
            margin-bottom: 0.5rem;
        }
        .validation-errors .error-icon svg {
            width: 24px;
            height: 24px;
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
            ${description ? `<p class="description">${description}</p>` : ''}
            ${errorBoxHtml}
            ${fieldsHtml}
            <button type="submit">${submitText}</button>
        </form>
    </div>
</body>
</html>`;
}

// Generate success page HTML
function generateSuccessPage(title: string, message: string): string {
    return `<!DOCTYPE html>
<html lang="de">
<head>
    <title>${title} - Erfolgreich</title>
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
        ${message}
    </div>
</body>
</html>`;
}

export class FormUltimateResponse implements INodeType {
    description: INodeTypeDescription = {
        displayName: 'Form Ultimate Response',
        name: 'formUltimateResponse',
        icon: 'fa:reply',
        group: ['output'],
        version: 1,
        description: 'Send response back to Form Ultimate submission (for AI validation workflows)',
        defaults: {
            name: 'Form Ultimate Response',
        },
        inputs: ['main'],
        outputs: ['main'],
        properties: [
            {
                displayName: 'Response Type',
                name: 'responseType',
                type: 'options',
                options: [
                    {
                        name: 'Show Errors (Re-render Form)',
                        value: 'errors',
                        description: 'Show the form again with error messages and pre-filled values',
                    },
                    {
                        name: 'Show Success',
                        value: 'success',
                        description: 'Show a success message',
                    },
                    {
                        name: 'Redirect',
                        value: 'redirect',
                        description: 'Redirect to another URL',
                    },
                ],
                default: 'errors',
                description: 'What response to send back to the user',
            },
            // Error Mode Settings
            {
                displayName: 'Error Header',
                name: 'errorHeader',
                type: 'string',
                default: 'Bitte korrigiere folgende Fehler:',
                displayOptions: {
                    show: {
                        responseType: ['errors'],
                    },
                },
                description: 'Header text shown above the error list',
            },
            {
                displayName: 'Errors Source',
                name: 'errorsSource',
                type: 'options',
                options: [
                    {
                        name: 'From Input (AI Agent)',
                        value: 'input',
                        description: 'Get errors from the input data (e.g., from AI Agent output)',
                    },
                    {
                        name: 'Custom',
                        value: 'custom',
                        description: 'Define errors manually',
                    },
                ],
                default: 'input',
                displayOptions: {
                    show: {
                        responseType: ['errors'],
                    },
                },
            },
            {
                displayName: 'Errors Field',
                name: 'errorsField',
                type: 'string',
                default: 'errors',
                placeholder: 'errors',
                displayOptions: {
                    show: {
                        responseType: ['errors'],
                        errorsSource: ['input'],
                    },
                },
                description: 'Field name containing the errors array (e.g., "errors" or "output.errors")',
            },
            {
                displayName: 'Custom Errors',
                name: 'customErrors',
                type: 'string',
                typeOptions: {
                    rows: 3,
                },
                default: '',
                placeholder: 'Error 1\nError 2\nError 3',
                displayOptions: {
                    show: {
                        responseType: ['errors'],
                        errorsSource: ['custom'],
                    },
                },
                description: 'One error per line',
            },
            // Success Mode Settings
            {
                displayName: 'Success Message',
                name: 'successMessage',
                type: 'string',
                typeOptions: {
                    editor: 'code',
                    // @ts-ignore
                    editorLanguage: 'html',
                },
                default: '<h3>Erfolgreich gesendet!</h3><p>Vielen Dank für deine Anfrage.</p>',
                displayOptions: {
                    show: {
                        responseType: ['success'],
                    },
                },
            },
            // Redirect Mode Settings
            {
                displayName: 'Redirect URL',
                name: 'redirectUrl',
                type: 'string',
                default: '',
                placeholder: 'https://example.com/thank-you',
                displayOptions: {
                    show: {
                        responseType: ['redirect'],
                    },
                },
            },
            // Form Config Source
            {
                displayName: 'Form Config Source',
                name: 'formConfigSource',
                type: 'options',
                options: [
                    {
                        name: 'From Form Ultimate Node',
                        value: 'input',
                        description: 'Use formConfig from the Form Ultimate node output',
                    },
                    {
                        name: 'Custom',
                        value: 'custom',
                        description: 'Define form config manually (advanced)',
                    },
                ],
                default: 'input',
                displayOptions: {
                    show: {
                        responseType: ['errors'],
                    },
                },
            },
            {
                displayName: 'Form Data Source',
                name: 'formDataSource',
                type: 'options',
                options: [
                    {
                        name: 'From Form Ultimate Node',
                        value: 'input',
                        description: 'Use data from the Form Ultimate node output',
                    },
                    {
                        name: 'Custom Expression',
                        value: 'custom',
                        description: 'Define form data path manually',
                    },
                ],
                default: 'input',
                displayOptions: {
                    show: {
                        responseType: ['errors'],
                    },
                },
            },
        ],
    };

    async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
        const items = this.getInputData();
        const responseType = this.getNodeParameter('responseType', 0) as string;

        // Get all input data - we need to find formConfig and data from Form Ultimate
        const inputData = items[0]?.json || {};

        // Find formConfig and original form data
        // They should be passed from Form Ultimate node
        let formConfig = inputData.formConfig as IDataObject | undefined;
        let formData = inputData.data as IDataObject | undefined;

        // Search in nested structures if not found directly (in case data passes through other nodes)
        if (!formConfig) {
            for (const key of Object.keys(inputData)) {
                const val = inputData[key] as any;
                if (val && typeof val === 'object' && val.formConfig) {
                    formConfig = val.formConfig;
                    if (!formData && val.data) {
                        formData = val.data;
                    }
                    break;
                }
            }
        }

        let responseBody = '';
        let statusCode = 200;

        if (responseType === 'errors') {
            // Get errors
            let errors: string[] = [];
            const errorsSource = this.getNodeParameter('errorsSource', 0) as string;

            if (errorsSource === 'input') {
                const errorsField = this.getNodeParameter('errorsField', 0) as string;
                // Navigate to the errors field (supports nested paths like "output.errors")
                let errorsValue: any = inputData;
                for (const part of errorsField.split('.')) {
                    errorsValue = errorsValue?.[part];
                }
                if (Array.isArray(errorsValue)) {
                    errors = errorsValue.map(e => String(e));
                } else if (typeof errorsValue === 'string') {
                    errors = [errorsValue];
                }
            } else {
                const customErrors = this.getNodeParameter('customErrors', 0) as string;
                errors = customErrors.split('\n').filter(e => e.trim());
            }

            const errorHeader = this.getNodeParameter('errorHeader', 0) as string;

            // Generate form HTML with errors
            responseBody = generateFormWithErrors(formConfig, formData || {}, errors, errorHeader);
            statusCode = 422; // Unprocessable Entity

        } else if (responseType === 'success') {
            const successMessage = this.getNodeParameter('successMessage', 0) as string;
            const title = (formConfig?.title as string) || 'Form';
            responseBody = generateSuccessPage(title, successMessage);

        } else if (responseType === 'redirect') {
            const redirectUrl = this.getNodeParameter('redirectUrl', 0) as string;
            // Return redirect response
            return [[{
                json: {
                    headers: { Location: redirectUrl },
                    statusCode: 302,
                    body: '',
                },
                pairedItem: { item: 0 },
            }]];
        }

        // Return the response in format that Respond to Webhook understands
        // The body is the main output - Respond to Webhook should use {{ $json.body }}
        return [[{
            json: {
                body: responseBody,
                contentType: 'text/html',
                statusCode,
                // Also pass through original data for further processing
                originalData: inputData,
            },
            pairedItem: { item: 0 },
        }]];
    }
}
