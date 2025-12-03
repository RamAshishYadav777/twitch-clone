-- Create transactions table
create table transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users on delete set null,
  streamer_id uuid references auth.users on delete cascade not null,
  amount decimal not null,
  currency text default 'INR',
  status text default 'pending', -- pending, success, failed
  razorpay_payment_id text,
  razorpay_order_id text unique,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
alter table transactions enable row level security;

-- Policies
create policy "Users can view their own transactions (sent)" on transactions
  for select using (auth.uid() = user_id);

create policy "Streamers can view their received transactions" on transactions
  for select using (auth.uid() = streamer_id);

create policy "Users can insert transactions" on transactions
  for insert with check (auth.uid() = user_id);

-- Only server (service role) should ideally update status, but for MVP we might need client update or webhook
-- For security, status updates should be done via secure API endpoints (service role)
-- But if we use RLS for updates, we need to be careful.
-- Let's allow users to update their own transaction if they have the order_id (during verification flow)
-- Actually, verification API will handle the update using service role client.
-- So no update policy for public users needed for now.
