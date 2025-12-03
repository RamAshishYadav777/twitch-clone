-- Fix streams relationship
alter table streams
drop constraint streams_user_id_fkey,
add constraint streams_user_id_fkey
foreign key (user_id)
references profiles(id)
on delete cascade;

-- Fix follows relationship (just in case)
alter table follows
drop constraint if exists follows_follower_id_fkey,
add constraint follows_follower_id_fkey
foreign key (follower_id)
references profiles(id)
on delete cascade;

alter table follows
drop constraint if exists follows_following_id_fkey,
add constraint follows_following_id_fkey
foreign key (following_id)
references profiles(id)
on delete cascade;
