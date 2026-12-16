<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use PHPOpenSourceSaver\JWTAuth\Contracts\JWTSubject;


class User extends Authenticatable  implements JWTSubject
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable;

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     * 
     */

    protected $fillable = [
        'name',
        'email',
        'password',
        'role',
        'phone',
        'avatar',
        'gender',
        'dob',
        'department',
        'designation',
        'employment_type',
        'joining_date',
        'salary',
        'status',
        'address',
        'city',
        'state',
        'country',
        'pincode',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * The attributes that should be appended to JSON form.
     *
     * @var list<string>
     */
    protected $appends = [
        'avatar_url',
    ];


    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'joining_date' => 'date',
            'dob' => 'date',
            'salary' => 'decimal:2',
            'password' => 'hashed',
        ];
    }


    public function getAvatarUrlAttribute(): ?string
    {
          if($this->avatar){
            if(str_starts_with($this->avatar, 'http://') ||  str_starts_with($this->avatar, 'https://')){
                    return $this->avatar;
                }
                return url('storage/' . $this->avatar);
          }

        return null;

    }

    public function getJWTIdentifier()
    {
        return $this->getKey();
    }

    public function getJWTCustomClaims(): array
    {
        return [
            'role' => $this->role,
            'name' => $this->name,
            'email' => $this->email,
        ];
    }

    public function isAdmin(): bool
    {
        return $this->role === 'admin';
    }

    public function isEmployee(): bool
    {
        return $this->role === 'employee';
    }

    public function isActive(): bool
    {
        return $this->status === 'active';
    }

    public function projects()
    {
        return $this->belongsToMany(Project::class, 'project_user')->withTimestamps();
    }

    public function tasks()
    {
        return $this->hasMany(Task::class, 'assigned_to');
    }

    public function createdTokens()
    {
        return $this->hasMany(Token::class, 'created_by');
    }

    public function assignedTokens()
    {
        return $this->hasMany(Token::class, 'assigned_to');
    }
}
