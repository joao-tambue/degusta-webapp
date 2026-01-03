export type EditMotoboyModalProps = {
  motoboy: {
    id: number | string;
    name: string;
    phone_number: string;
    license_plate: string;
  };
  onClose: () => void;
  onSuccess: () => void;
};