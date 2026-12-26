import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { provideRouter, Router, TitleStrategy } from '@angular/router';
import { NEGOCIO } from '../../../negocio/ficha';
import { FICHA } from './negocio.service';
import { TituloStrategy } from './titulo.strategy';

@Component({ template: '' })
class VaciaComponent {}

describe('TituloStrategy', () => {
  it('usa la actividad en la página pública y la sección en el panel', async () => {
    TestBed.configureTestingModule({
      providers: [
        {
          provide: FICHA,
          useValue: { ...NEGOCIO, nombre: 'Moto Ruta', actividad: 'Taller de motos' },
        },
        { provide: TitleStrategy, useClass: TituloStrategy },
        provideRouter([
          { path: '', component: VaciaComponent },
          { path: 'clientes', component: VaciaComponent, title: 'Clientes' },
        ]),
      ],
    });
    const router = TestBed.inject(Router);
    const titulo = TestBed.inject(Title);

    await router.navigateByUrl('/');
    expect(titulo.getTitle()).toBe('Moto Ruta — Taller de motos');
    await router.navigateByUrl('/clientes');
    expect(titulo.getTitle()).toBe('Clientes · Panel Moto Ruta');
  });
});
