import type { ZodError } from 'zod';

export type TErrorDetail = {
    field: string;
    message: string;
};

const formatZodErrorMessage = (err: ZodError): TErrorDetail[] => {
    return err.issues.map((issue) => ({
        field: String(issue.path[issue.path.length - 1] ?? ''),
        message: issue.message,
    }));
};

export default formatZodErrorMessage;
