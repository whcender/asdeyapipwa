import type { AppData, Customer, Job, NewPaymentInput, Payment } from "../types";

export interface DataRepository {
  getAll(): Promise<AppData>;
  createCustomer(customer: Customer): Promise<Customer>;
  deleteCustomer(customerId: string): Promise<void>;
  createJob(job: Job): Promise<Job>;
  updateJob(job: Job): Promise<Job>;
  deleteJob(jobId: string): Promise<void>;
  addPayment(payment: Payment, input: NewPaymentInput): Promise<{ payment: Payment; job: Job }>;
}
