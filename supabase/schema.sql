create table bookings(id bigint generated always as identity primary key,ref text unique not null,request_id uuid unique not null,
 name text not null,phone text not null,email text not null,service text not null,date date not null,time time not null,location text not null,message text,
 status text not null default 'Pending' check(status in('Pending','Confirmed','Completed','Cancelled')),wa_status text default 'not sent',created_at timestamptz not null default now());
create table packages(id bigint generated always as identity primary key,name text not null,price text default '',description text default '',details text default '',image text default '',sort int default 0);
create table admins(user_id uuid primary key references auth.users on delete cascade);
create function is_admin() returns boolean language sql security definer set search_path='' as $$select exists(select 1 from public.admins where user_id=auth.uid())$$;
alter table bookings enable row level security;alter table packages enable row level security;alter table admins enable row level security;
revoke all on bookings,packages,admins from anon,authenticated;
grant select on packages to anon,authenticated;grant insert,update,delete on packages to authenticated;
grant select,update on bookings to authenticated;grant all on bookings,packages to service_role;
create policy read_packages on packages for select using(true);
create policy admin_packages on packages for all to authenticated using(is_admin()) with check(is_admin());
create policy admin_bookings on bookings for all to authenticated using(is_admin()) with check(is_admin());
insert into packages(name,price,description,details,sort) values('Wedding','₹25,000','Full-day coverage.','8 hours',1),('Pre-wedding','₹12,000','Couple shoot.','3 hours',2),('Portrait','₹3,000','Individual or family.','1 hour',3),('Event','₹8,000','Functions and gatherings.','4 hours',4),('Birthday','₹5,000','Party moments.','3 hours',5),('Product','₹4,000','Photos of your products.','10 products',6),('Other','On request','Tell us your idea.','Custom',7);
