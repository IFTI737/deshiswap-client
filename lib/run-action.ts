import { toast } from 'sonner';
import { errorMessage } from './api';

/** Runs an API call, shows the result as a toast, and tells the dialog if it may close. */
export const runAction = async (action: () => Promise<unknown>, success: string, onDone?: () => void): Promise<boolean> => {
  try {
    await action();
    toast.success(success);
    onDone?.();
    return true;
  } catch (error) {
    toast.error(errorMessage(error));
    return false;
  }
};
